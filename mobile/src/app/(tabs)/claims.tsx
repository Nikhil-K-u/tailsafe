import { router } from 'expo-router';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { claimApi } from '../../api/services';
import { Button, Card, Empty, ErrorText, Loading, Muted, StatusBadge, money, shortDate, styles } from '../../components/ui';
import { colors } from '../../components/theme';
import { useAsync } from '../../components/useAsync';

export default function ClaimsScreen() {
  const { data, error, loading, refreshing, refresh } = useAsync(claimApi.list);
  if (loading) return <Loading />;

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={data ?? []}
      keyExtractor={(c) => String(c.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      ListHeaderComponent={
        <View style={{ gap: 8 }}>
          <ErrorText error={error} />
          <Button title="+ Submit a claim" onPress={() => router.push('/claims/new')} />
        </View>
      }
      ListEmptyComponent={<Empty text="No claims yet." />}
      renderItem={({ item }) => (
        <Pressable onPress={() => router.push({ pathname: '/claims/[id]', params: { id: String(item.id) } })}>
          <Card>
            <View style={styles.row}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{item.diagnosis}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Muted>
              {item.petName} · {item.vetClinicName} · {shortDate(item.treatmentDate)}
            </Muted>
            <Text style={{ marginTop: 6, fontWeight: '600', color: colors.text }}>
              {money(item.claimAmount)}
              {item.approvedAmount != null ? `  →  approved ${money(item.approvedAmount)}` : ''}
            </Text>
          </Card>
        </Pressable>
      )}
    />
  );
}
