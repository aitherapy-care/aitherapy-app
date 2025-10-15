import { MMKV } from 'react-native-mmkv';

import { Buffer } from 'buffer';

import { getRandomValues } from 'expo-crypto';

export const storage = new MMKV();

// localStorage adapter for MMKV
export const mmkvStorage = {
  setItem: (key: string, value: string) => storage.set(key, value),
  getItem: (key: string) => storage.getString(key) ?? null,
  removeItem: (key: string) => storage.delete(key),
};

const MASTER_KEY_ID = 'mmkv_encryption_key';

function generateEncryptionKey(): string {
  const keyArray = new Uint8Array(32);
  getRandomValues(keyArray);
  return Buffer.from(keyArray).toString('base64');
}

function getOrCreateEncryptionKey(): string {
  let key = storage.getString(MASTER_KEY_ID);

  if (!key) {
    key = generateEncryptionKey();
    storage.set(MASTER_KEY_ID, key);
  }

  return key;
}

export const secureStorage = new MMKV({
  id: 'secure',
  encryptionKey: getOrCreateEncryptionKey(),
});
