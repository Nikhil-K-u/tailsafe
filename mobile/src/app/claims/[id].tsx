import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { claimApi } from '../../api/services';
import { Card, ErrorText, Loading, Muted, StatusBadge, Title, money, shortDate, styles } from '../../components/ui';
import { colors } from '../../components/theme';
import { useAsync } from '../../components/useAsync';

function Row({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <View style={[styles.row, { paddingVertical: 6 }]}>
      <Muted>{label}</Muted>
      <Text style={{ color: colors.text, fontWeight: '500', flexShrink: 1, textAlign: 'right' }}>{value ?? '—'}</Text>
    </View>
  );
}

export default function ClaimDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: c, error, loading } = useAsync(() => claimApi.get(Number(id)));
  if (loading) return <Loading />;
  if (!c) return <ErrorText error={error} />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.row}>
          <Title>{c.diagnosis}</Title>
          <StatusBadge status={c.status} />
        </View>
        <Row label="Pet" value={c.petName} />
        <Row label="Clinic" value={c.vetClinicName} />
        <Row label="Treatment" value={c.treatmentType} />
        <Row label="Treatment date" value={shortDate(c.treatmentDate)} />
        <Row label="Medications" value={c.medications || '—'} />
        <Row label="Submitted" value={shortDate(c.createdAt)} />
      </Card>
      <Card>
        <Title>Payout</Title>
        <Row label="Claimed" value={money(c.claimAmount)} />
        <Row label="Deductible applied" value={money(c.deductibleApplied)} />
        <Row label="Approved" value={money(c.approvedAmount)} />
        {c.decisionReason ? <Text style={{ marginTop: 8, color: colors.text }}>{c.decisionReason}</Text> : null}
        {c.reviewedAt ? <Muted>Reviewed {shortDate(c.reviewedAt)}</Muted> : null}
      </Card>
    </ScrollView>
  );
}
