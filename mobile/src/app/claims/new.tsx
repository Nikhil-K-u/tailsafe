import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { UploadFile } from '../../api/client';
import { claimApi, policyApi } from '../../api/services';
import { Chips } from '../../components/Chips';
import { Button, Card, ErrorText, Field, Loading, Muted, styles } from '../../components/ui';
import { colors } from '../../components/theme';
import { useAsync } from '../../components/useAsync';

const today = () => new Date().toISOString().slice(0, 10);

export default function NewClaimScreen() {
  const { data: policies, loading } = useAsync(async () => (await policyApi.list()).filter((p) => p.status === 'ACTIVE'));
  const [policyId, setPolicyId] = useState<number | undefined>();
  const [form, setForm] = useState({ treatmentDate: today(), vetClinicName: '', diagnosis: '', treatmentType: '', medications: '', claimAmount: '' });
  const [receipt, setReceipt] = useState<UploadFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  if (loading) return <Loading />;

  const pick = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
    if (!res.canceled) {
      const f = res.assets[0];
      setReceipt({ uri: f.uri, name: f.name, mimeType: f.mimeType });
    }
  };

  const submit = async () => {
    if (!policyId || !receipt) return;
    setSaving(true);
    setError(null);
    try {
      await claimApi.submit({ ...form, policyId, claimAmount: Number(form.claimAmount), receipt });
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not submit claim');
    } finally {
      setSaving(false);
    }
  };

  const valid =
    policyId && receipt && form.vetClinicName && form.diagnosis && form.treatmentType &&
    /^\d{4}-\d{2}-\d{2}$/.test(form.treatmentDate) && Number(form.claimAmount) > 0;

  if (!policies?.length) {
    return (
      <View style={[styles.screen, styles.content]}>
        <Card>
          <Muted>You need an active policy before you can file a claim. Subscribe to a plan from the Plans tab.</Muted>
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <Text style={{ fontWeight: '700', color: colors.text, marginBottom: 6 }}>Policy</Text>
        <Chips options={policies.map((p) => ({ label: `${p.petName} · ${p.planName}`, value: p.id }))} value={policyId} onChange={setPolicyId} />
      </Card>
      <Card>
        <Field label="Treatment date (YYYY-MM-DD)" value={form.treatmentDate} onChangeText={set('treatmentDate')} />
        <Field label="Vet clinic" value={form.vetClinicName} onChangeText={set('vetClinicName')} />
        <Field label="Diagnosis" value={form.diagnosis} onChangeText={set('diagnosis')} />
        <Field label="Treatment type" value={form.treatmentType} onChangeText={set('treatmentType')} placeholder="e.g. Surgery, Consultation" />
        <Field label="Medications (optional)" value={form.medications} onChangeText={set('medications')} />
        <Field label="Claim amount" value={form.claimAmount} onChangeText={set('claimAmount')} keyboardType="decimal-pad" />
        <Button title={receipt ? `Receipt: ${receipt.name}` : 'Attach receipt'} variant="secondary" onPress={pick} />
      </Card>
      <ErrorText error={error} />
      <Button title="Submit claim" onPress={submit} loading={saving} disabled={!valid} />
    </ScrollView>
  );
}
