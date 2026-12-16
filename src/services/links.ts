import { Linking } from 'react-native';

const allowedProtocols = new Set(['http:', 'https:', 'mailto:', 'tel:']);

export function isAllowedExternalUrl(value: string): boolean {
  try {
    return allowedProtocols.has(new URL(value).protocol);
  } catch {
    return false;
  }
}

export async function openExternalUrl(value: string): Promise<boolean> {
  if (!isAllowedExternalUrl(value)) return false;
  try {
    if (!(await Linking.canOpenURL(value))) return false;
    await Linking.openURL(value);
    return true;
  } catch {
    return false;
  }
}

export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
