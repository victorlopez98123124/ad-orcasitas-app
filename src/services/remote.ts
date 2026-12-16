import AsyncStorage from '@react-native-async-storage/async-storage';

import { config } from '@/config';

export const isRecord = (value: unknown): value is Record<string, unknown> => (
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)
);

export async function fetchRemoteJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.remoteTimeoutMs);

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function readCachedJson<T>(key: string, guard: (value: unknown) => value is T): Promise<T | undefined> {
  try {
    const cached = await AsyncStorage.getItem(key);
    if (!cached) return undefined;
    const parsed: unknown = JSON.parse(cached);
    return guard(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export async function writeCachedJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A storage failure must not make fresh remote content unusable.
  }
}
