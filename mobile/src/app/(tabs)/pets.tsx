import { router } from 'expo-router';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { petApi } from '../../api/services';
import { Button, Card, Empty, ErrorText, Loading, Muted, StatusBadge, styles } from '../../components/ui';
import { colors } from '../../components/theme';
import { useAsync } from '../../components/useAsync';

export default function PetsScreen() {
  const { data, error, loading, refreshing, refresh } = useAsync(petApi.list);
  if (loading) return <Loading />;

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={data ?? []}
      keyExtractor={(p) => String(p.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      ListHeaderComponent={
        <View style={{ gap: 8 }}>
          <ErrorText error={error} />
          <Button title="+ Add a pet" onPress={() => router.push('/pets/new')} />
        </View>
      }
      ListEmptyComponent={<Empty text="No pets yet. Add one to check eligibility and get covered." />}
      renderItem={({ item }) => (
        <Pressable onPress={() => router.push({ pathname: '/pets/[id]', params: { id: String(item.id) } })}>
          <Card>
            <View style={styles.row}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
                {item.species?.toLowerCase().includes('cat') ? '🐱' : '🐶'} {item.name}
              </Text>
              <StatusBadge status={item.eligibilityStatus} />
            </View>
            <Muted>
              {item.breed} · {item.age} yrs · {item.gender}
            </Muted>
          </Card>
        </Pressable>
      )}
    />
  );
}
