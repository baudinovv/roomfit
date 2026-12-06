import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// SecureStore (Keychain / Keystore) is not available in the browser; Expo web uses localStorage.
const web = Platform.OS === 'web';

export const tokenStorage = {
  get: (key: string) => (web ? AsyncStorage.getItem(key) : SecureStore.getItemAsync(key)),
  set: (key: string, value: string) => (web ? AsyncStorage.setItem(key, value) : SecureStore.setItemAsync(key, value)),
  remove: (key: string) => (web ? AsyncStorage.removeItem(key) : SecureStore.deleteItemAsync(key)),
};
