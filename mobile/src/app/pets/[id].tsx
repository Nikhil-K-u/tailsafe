import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, Text, View } from 'react-native';
import { petApi, policyApi } from '../../api/services';
import { Button, Card, ErrorText, Loading, Muted, StatusBadge, Title, shortDate, styles } from '../../components/ui';
import { colors } from '../../components/theme';
import { useAsync } from '../../components/useAsync';

export default function PetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const petId = Number(id);
  const { data, error, loading, refresh } = useAsync(async () => {
    const [pet, policies] = await Promise.all([petApi.get(petId), policyApi.list()]);
    return { pet, policies: policies.filter((p) => p.petId === petId) };
  });

  if (loading) return <Loading />;
  if (!data) return <ErrorText error={error} />;
  const { pet, policies } = data;

  const cancelPolicy = (policyId: number) =>
    Alert.alert('Cancel policy?', 'Coverage for this pet will stop.', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Cancel policy',
        style: 'destructive',
        onPress: async () => {
          try {
            await policyApi.cancel(policyId);
            await refresh();
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : String(e));
          }
        },
      },
    ]);

  const deletePet = () =>
    Alert.alert(`Remove ${pet.name}?`, 'This cannot be undone. Pets with an active policy cannot be removed.', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await petApi.remove(pet.id);
            router.back();
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : String(e));
          }
        },
      },
    ]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: pet.name }} />
      <Card>
        <View style={styles.row}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>{pet.name}</Text>
          <StatusBadge status={pet.eligibilityStatus} />
        </View>
        <Muted>
          {pet.species} · {pet.breed} · {pet.age} yrs · {pet.gender}
        </Muted>
        {pet.eligibilityReason ? <Text style={{ marginTop: 10, color: colors.text }}>{pet.eligibilityReason}</Text> : null}
      </Card>
      {pet.medicalSummary ? (
        <Card>
          <Title>Medical summary</Title>
          <Text style={{ marginTop: 6, color: colors.text }}>{pet.medicalSummary}</Text>
          {pet.preExistingConditions?.length ? (
            <View style={{ marginTop: 8 }}>
              <Muted>Pre-existing: {pet.preExistingConditions.join(', ')}</Muted>
            </View>
          ) : null}
        </Card>
      ) : null}
      <Card>
        <Title>Policies</Title>
        {policies.length === 0 ? (
          <View style={{ marginTop: 6 }}>
            <Muted>No policy yet. {pet.eligibilityStatus === 'ELIGIBLE' ? 'Pick one from the Plans tab.' : ''}</Muted>
          </View>
        ) : (
          policies.map((p) => (
            <View key={p.id} style={{ marginTop: 12, gap: 6 }}>
              <View style={styles.row}>
                <Text style={{ fontWeight: '700', color: colors.text }}>{p.planName}</Text>
                <StatusBadge status={p.status} />
              </View>
              <Muted>
                {shortDate(p.startDate)} – {shortDate(p.endDate)}
              </Muted>
              {p.status === 'ACTIVE' ? <Button title="Cancel policy" variant="secondary" onPress={() => cancelPolicy(p.id)} /> : null}
            </View>
          ))
        )}
      </Card>
      <Button title="Remove pet" variant="danger" onPress={deletePet} />
    </ScrollView>
  );
}
