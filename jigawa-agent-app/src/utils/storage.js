import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const memoryStore = new Map();

function hasSecureStoreApi() {
  return (
    typeof SecureStore?.getItemAsync === 'function' &&
    typeof SecureStore?.setItemAsync === 'function' &&
    typeof SecureStore?.deleteItemAsync === 'function'
  );
}

function hasWebStorage() {
  return typeof globalThis?.localStorage !== 'undefined';
}

function shouldPreferWebStorage() {
  return Platform.OS === 'web' && hasWebStorage();
}

async function getItem(key) {
  if (shouldPreferWebStorage()) {
    return globalThis.localStorage.getItem(key);
  }

  if (hasSecureStoreApi()) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      // Fall back below if native SecureStore bridge is unavailable.
    }
  }

  return memoryStore.has(key) ? memoryStore.get(key) : null;
}

async function setItem(key, value) {
  if (shouldPreferWebStorage()) {
    globalThis.localStorage.setItem(key, value);
    return;
  }

  if (hasSecureStoreApi()) {
    try {
      await SecureStore.setItemAsync(key, value);
      return;
    } catch {
      // Fall back below if native SecureStore bridge is unavailable.
    }
  }

  memoryStore.set(key, value);
}

async function removeItem(key) {
  if (shouldPreferWebStorage()) {
    globalThis.localStorage.removeItem(key);
    return;
  }

  if (hasSecureStoreApi()) {
    try {
      await SecureStore.deleteItemAsync(key);
      return;
    } catch {
      // Fall back below if native SecureStore bridge is unavailable.
    }
  }

  memoryStore.delete(key);
}

export const storage = {
  getItem,
  setItem,
  removeItem,
};
