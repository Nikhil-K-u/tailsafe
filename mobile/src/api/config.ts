import Constants from 'expo-constants';

/**
 * Base URL of the TailSafe backend, *including* the `/api` prefix that nginx routes to Spring Boot.
 * Resolution order:
 *   1. EXPO_PUBLIC_API_URL (inlined at bundle time, so it can differ per EAS Update channel / build profile)
 *   2. expo.extra.apiUrl in app.json
 */
const fromEnv = process.env.EXPO_PUBLIC_API_URL;
const fromConfig = (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl;

export const API_URL = (fromEnv || fromConfig || 'http://localhost/api').replace(/\/+$/, '');
export const API_V1 = `${API_URL}/v1`;
