import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { API_URL } from '../../api/config';
import { useAuth } from '../../context/AuthContext';
import { useOtaUpdates } from '../../updates/useOtaUpdates';
import { Button, Card, Muted, Title, styles } from '../../components/ui';
import { colors } from '../../components/theme';

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={[styles.row, { paddingVertical: 6 }]}>
      <Muted>{label}</Muted>
      <Text style={{ color: colors.text, fontWeight: '500', flexShrink: 1, textAlign: 'right' }} numberOfLines={1}>
        {value || '—'}
      </Text>
    </View>
  );
}

export default function AccountScreen() {
  const { user, logout } = useAuth();
  const ota = useOtaUpdates();
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    try {
      const { available } = await ota.checkNow();
      if (!available) Alert.alert('Up to date', 'You are running the latest version.');
    } catch (e) {
      Alert.alert('Update check failed', e instanceof Error ? e.message : String(e));
    } finally {
      setChecking(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Title>{user?.fullName}</Title>
        <Muted>{user?.email}</Muted>
        <Muted>{user?.phone}</Muted>
      </Card>

      <Card>
        <Title>App version</Title>
        <Row label="Version" value={Constants.expoConfig?.version} />
        <Row label="Update channel" value={ota.info.channel ?? (ota.enabled ? 'none' : 'dev build')} />
        <Row label="Runtime version" value={ota.info.runtimeVersion} />
        <Row label="Running" value={ota.info.isEmbeddedLaunch ? 'Built-in bundle' : 'OTA update'} />
        <Row label="Update ID" value={ota.info.updateId?.slice(0, 8)} />
        <Row label="Published" value={ota.info.createdAt?.toLocaleString()} />
        <Row label="API" value={API_URL} />
        <View style={{ marginTop: 12, gap: 8 }}>
          {ota.isUpdatePending ? (
            <Button title="Restart to apply update" onPress={() => ota.applyUpdate()} />
          ) : (
            <Button
              title={ota.enabled ? 'Check for updates' : 'Updates disabled in development'}
              variant="secondary"
              onPress={check}
              loading={checking || ota.isChecking || ota.isDownloading}
              disabled={!ota.enabled}
            />
          )}
        </View>
      </Card>

      <Button title="Sign out" variant="danger" onPress={logout} />
    </ScrollView>
  );
}
