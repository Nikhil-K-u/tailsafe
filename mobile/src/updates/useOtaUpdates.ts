import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import * as Updates from 'expo-updates';

/**
 * Over-the-air update handling (EAS Update).
 *
 * - On cold start, expo-updates checks the update server itself (`checkAutomatically: ON_LOAD` in app.json)
 *   and downloads anything new in the background; it is applied on the next launch.
 * - This hook additionally checks whenever the app returns to the foreground (throttled), so long-running
 *   sessions pick up fixes without a full restart.
 * - Once an update is downloaded (`isUpdatePending`), the UI offers "Restart now" which calls `reloadAsync()`.
 *
 * Updates are not available in development / Expo Go: `Updates.isEnabled` is false there, and everything
 * below becomes a no-op.
 */
const FOREGROUND_CHECK_INTERVAL_MS = 15 * 60 * 1000;

export function useOtaUpdates() {
  const state = Updates.useUpdates();
  const lastCheck = useRef(0);
  const enabled = Updates.isEnabled && !__DEV__;

  const checkNow = useCallback(async () => {
    if (!enabled) return { available: false as const };
    lastCheck.current = Date.now();
    const result = await Updates.checkForUpdateAsync();
    if (result.isAvailable) {
      await Updates.fetchUpdateAsync();
    }
    return { available: result.isAvailable };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active' && Date.now() - lastCheck.current > FOREGROUND_CHECK_INTERVAL_MS) {
        checkNow().catch(() => undefined); // offline etc. — try again next time
      }
    });
    return () => sub.remove();
  }, [enabled, checkNow]);

  return {
    enabled,
    ...state,
    checkNow,
    applyUpdate: () => Updates.reloadAsync(),
    info: {
      channel: Updates.channel,
      runtimeVersion: Updates.runtimeVersion,
      updateId: Updates.updateId,
      createdAt: Updates.createdAt,
      isEmbeddedLaunch: Updates.isEmbeddedLaunch,
    },
  };
}
