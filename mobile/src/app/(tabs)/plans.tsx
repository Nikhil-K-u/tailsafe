import { useState } from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { petApi, planApi, policyApi } from '../../api/services';
import { Chips } from '../../components/Chips';
import { Button, Card, Empty, ErrorText, Loading, Muted, money, styles } from '../../components/ui';
import { colors } from '../../components/theme';
import { useAsync } from '../../components/useAsync';

export default function PlansScreen() {
  const { data, error, loading, refreshing, refresh } = useAsync(async () => {
    const [plans, pets, policies] = await Promise.all([planApi.list(), petApi.list(), policyApi.list()]);
    return { plans, pets, policies };
  });
  const [petId, setPetId] = useState<number | undefined>();
  const [busyPlan, setBusyPlan] = useState<number | null>(null);

  if (loading) return <Loading />;

  // Business rules (PRD 6.2): pet must be ELIGIBLE and can only hold one ACTIVE policy.
  const insuredPetIds = new Set(data?.policies.filter((p) => p.status === 'ACTIVE').map((p) => p.petId));
  const eligiblePets = (data?.pets ?? []).filter((p) => p.eligibilityStatus === 'ELIGIBLE' && !insuredPetIds.has(p.id));

  const subscribe = async (planId: number, planName: string) => {
    if (!petId) return;
    setBusyPlan(planId);
    try {
      await policyApi.subscribe(petId, planId);
      Alert.alert('Covered! 🎉', `Your pet is now on the ${planName} plan.`);
      setPetId(undefined);
      await refresh();
    } catch (e) {
      Alert.alert('Could not subscribe', e instanceof Error ? e.message : String(e));
    } finally {
      setBusyPlan(null);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <ErrorText error={error} />
      <Card>
        <Text style={{ fontWeight: '700', color: colors.text, marginBottom: 6 }}>Choose a pet to cover</Text>
        {eligiblePets.length ? (
          <Chips options={eligiblePets.map((p) => ({ label: p.name, value: p.id }))} value={petId} onChange={setPetId} />
        ) : (
          <Muted>No eligible, uninsured pets. Add a pet and upload its medical record to check eligibility.</Muted>
        )}
      </Card>
      {data?.plans.length ? null : <Empty text="No plans available right now." />}
      {data?.plans.map((plan) => (
        <Card key={plan.id} style={plan.isPopular ? { borderWidth: 2, borderColor: colors.accent } : undefined}>
          {plan.isPopular ? <Text style={{ color: colors.accent, fontWeight: '700', marginBottom: 4 }}>★ Most popular</Text> : null}
          <View style={styles.row}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text }}>{plan.name}</Text>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.primary }}>{money(plan.monthlyPremium)}/mo</Text>
          </View>
          <Muted>{plan.description}</Muted>
          <View style={{ flexDirection: 'row', gap: 16, marginVertical: 12 }}>
            <Muted>Coverage {money(plan.coverageLimit)}</Muted>
            <Muted>Deductible {money(plan.deductible)}</Muted>
          </View>
          <Button
            title={petId ? 'Subscribe' : 'Select a pet first'}
            disabled={!petId}
            loading={busyPlan === plan.id}
            onPress={() => subscribe(plan.id, plan.name)}
          />
        </Card>
      ))}
    </ScrollView>
  );
}
