import { router } from 'expo-router';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { dashboardApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, ErrorText, Muted, Title, shortDate, styles } from '../../components/ui';
import { colors } from '../../components/theme';
import { useAsync } from '../../components/useAsync';

export default function HomeScreen() {
  const { user } = useAuth();
  const { data, error, refreshing, refresh } = useAsync(dashboardApi.stats);

  const stats = [
    { icon: '🐕', label: 'My Pets', value: String(data?.totalPets ?? 0) },
    { icon: '🛡️', label: 'Active Policies', value: String(data?.activePolicies ?? 0) },
    { icon: '📄', label: 'Total Claims', value: String(data?.totalClaims ?? 0) },
    { icon: '✅', label: 'Approval Rate', value: `${(data?.approvalRate ?? 0).toFixed(1)}%` },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>
        Hi {user?.fullName?.split(' ')[0] ?? 'there'} 👋
      </Text>
      <ErrorText error={error} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {stats.map((s) => (
          <Card key={s.label} style={{ flexBasis: '47%', flexGrow: 1 }}>
            <Text style={{ fontSize: 22 }}>{s.icon}</Text>
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 6 }}>{s.value}</Text>
            <Muted>{s.label}</Muted>
          </Card>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button title="Add pet" onPress={() => router.push('/pets/new')} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title="New claim" variant="secondary" onPress={() => router.push('/claims/new')} />
        </View>
      </View>
      <Card>
        <Title>Recent activity</Title>
        {(data?.recentActivity?.length ? data.recentActivity : [
          { icon: '👋', title: 'Welcome to TailSafe', description: 'Add your first pet to get started!', timestamp: '' },
        ]).map((a, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
            <Text style={{ fontSize: 20 }}>{a.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600', color: colors.text }}>{a.title}</Text>
              <Muted>{a.description}</Muted>
              {a.timestamp ? <Muted>{shortDate(a.timestamp)}</Muted> : null}
            </View>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}
