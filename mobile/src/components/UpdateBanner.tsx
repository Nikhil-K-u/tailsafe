import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOtaUpdates } from '../updates/useOtaUpdates';
import { colors } from './theme';

/** Shown app-wide once a new OTA update has been downloaded and is ready to apply. */
export function UpdateBanner() {
  const { enabled, isUpdatePending, applyUpdate } = useOtaUpdates();
  const insets = useSafeAreaInsets();
  if (!enabled || !isUpdatePending) return null;

  return (
    <View style={[styles.banner, { paddingBottom: 12 + insets.bottom }]}>
      <Text style={styles.text}>A new version of TailSafe is ready.</Text>
      <Pressable onPress={() => applyUpdate()} style={styles.action} accessibilityRole="button">
        <Text style={styles.actionText}>Restart now</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  text: { color: '#fff', fontWeight: '500', flex: 1, marginRight: 12 },
  action: { backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  actionText: { color: colors.primaryDark, fontWeight: '700' },
});
