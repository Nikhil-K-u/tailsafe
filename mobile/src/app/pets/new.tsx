import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { aiApi, petApi } from '../../api/services';
import type { EligibilityResult } from '../../types/models';
import { Button, Card, ErrorText, Field, Muted, StatusBadge, Title, styles } from '../../components/ui';
import { colors } from '../../components/theme';

const toList = (v: EligibilityResult['preExistingConditions']) =>
  Array.isArray(v) ? v : typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : [];

/**
 * Same flow as the web add-pet page: upload the vet's medical record → AI service extracts details and
 * decides eligibility → user reviews/edits the pre-filled form → POST /pets.
 */
export default function AddPetScreen() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [form, setForm] = useState({ name: '', species: '', breed: '', age: '', gender: '', medicalSummary: '', preExistingConditions: '' });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const pick = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
    if (res.canceled) return;
    const file = res.assets[0];
    setFileName(file.name);
    setResult(null);
    setError(null);
    setAnalyzing(true);
    try {
      const r = await aiApi.checkEligibility({ uri: file.uri, name: file.name, mimeType: file.mimeType });
      setResult(r);
      setForm({
        name: r.name ?? '',
        species: r.species ?? '',
        breed: r.breed ?? '',
        age: r.age != null ? String(r.age) : '',
        gender: r.gender ?? '',
        medicalSummary: r.medicalSummary ?? '',
        preExistingConditions: toList(r.preExistingConditions).join(', '),
      });
    } catch {
      setError('Failed to analyze medical records. Please try another file.');
    } finally {
      setAnalyzing(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await petApi.create({
        name: form.name,
        species: form.species,
        breed: form.breed,
        age: Number(form.age),
        gender: form.gender,
        medicalSummary: form.medicalSummary,
        preExistingConditions: toList(form.preExistingConditions),
        eligibilityStatus: result?.eligibilityStatus ?? 'PENDING',
        eligibilityReason: result?.eligibilityReason,
        eligibilityCheckedAt: new Date().toISOString(),
      });
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save pet');
    } finally {
      setSaving(false);
    }
  };

  const valid = form.name && form.species && form.breed && form.age !== '' && !isNaN(Number(form.age)) && form.gender;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <Title>1. Upload a medical record</Title>
        <View style={{ marginVertical: 8 }}>
          <Muted>A recent vet record (PDF or photo). Our AI checks eligibility and fills in the details for you.</Muted>
        </View>
        <Button title={fileName ? `Replace (${fileName})` : 'Choose file'} variant="secondary" onPress={pick} loading={analyzing} />
      </Card>

      {result ? (
        <Card>
          <View style={styles.row}>
            <Title>Eligibility</Title>
            {result.eligibilityStatus ? <StatusBadge status={result.eligibilityStatus} /> : null}
          </View>
          {result.eligibilityReason ? <Text style={{ color: colors.text, marginTop: 8 }}>{result.eligibilityReason}</Text> : null}
        </Card>
      ) : null}

      <ErrorText error={error} />

      {result ? (
        <Card>
          <Title>2. Confirm details</Title>
          <View style={{ height: 12 }} />
          <Field label="Name" value={form.name} onChangeText={set('name')} />
          <Field label="Species" value={form.species} onChangeText={set('species')} />
          <Field label="Breed" value={form.breed} onChangeText={set('breed')} />
          <Field label="Age (years)" value={form.age} onChangeText={set('age')} keyboardType="numeric" />
          <Field label="Gender" value={form.gender} onChangeText={set('gender')} />
          <Field label="Medical summary" value={form.medicalSummary} onChangeText={set('medicalSummary')} multiline />
          <Field label="Pre-existing conditions (comma separated)" value={form.preExistingConditions} onChangeText={set('preExistingConditions')} />
          <Button title="Save pet" onPress={save} loading={saving} disabled={!valid} />
        </Card>
      ) : null}
    </ScrollView>
  );
}
