// AsyncStorage guarda dados simples no aparelho (tipo o localStorage do navegador)
import AsyncStorage from '@react-native-async-storage/async-storage';
// SecureStore guarda dados de forma criptografada (bom para o token)
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Armazenamento local em duas camadas:
 * - `secure`: token de login e cópia do usuário → Keychain (iOS) / Keystore (Android) via expo-secure-store.
 * - `prefs`: preferências não sensíveis (tema) → AsyncStorage.
 *
 * Na web (só usada em desenvolvimento) o SecureStore não existe; caímos no AsyncStorage.
 */
// true no celular, false na web
const useSecure = Platform.OS !== 'web';

// funções para ler, salvar e apagar dados sensíveis
export const secure = {
  get: (key: string) => (useSecure ? SecureStore.getItemAsync(key) : AsyncStorage.getItem(key)),
  set: (key: string, value: string) => (useSecure ? SecureStore.setItemAsync(key, value) : AsyncStorage.setItem(key, value)),
  remove: (key: string) => (useSecure ? SecureStore.deleteItemAsync(key) : AsyncStorage.removeItem(key)),
};

// funções para preferências que não são sensíveis
export const prefs = {
  get: (key: string) => AsyncStorage.getItem(key),
  set: (key: string, value: string) => AsyncStorage.setItem(key, value),
};

// nomes das chaves usadas no armazenamento, centralizados para não errar a digitação
export const STORAGE_KEYS = {
  token: 'connecthub.token',
  user: 'connecthub.user',
  theme: 'connecthub.theme',
} as const;
