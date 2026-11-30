import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Backend URL.
 * 1. EXPO_PUBLIC_API_URL wins if set (e.g. in mobile/.env).
 * 2. Otherwise, when running through Expo Go / dev server, use the same host as the
 *    Metro bundler (your computer's LAN IP) on port 8080. Works on a real phone.
 * 3. Fallback: Android emulator reaches the host at 10.0.2.2, iOS simulator at localhost.
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  const hostUri = Constants.expoConfig?.hostUri; // e.g. "192.168.1.5:8081"
  const host = hostUri?.split(':')[0];
  if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:8080`;

  return Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';
}

export const API_URL = resolveApiUrl();

/** Turns "/files/x.jpg" from the API into a full URL. */
export function fileUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  return path.startsWith('http') ? path : `${API_URL}${path}`;
}
