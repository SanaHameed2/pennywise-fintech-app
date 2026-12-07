// src/lib/platform.ts
import { Capacitor } from '@capacitor/core';

/** The URL scheme the Android app registers; used by e-mail links (password reset) to open the app. */
export const NATIVE_SCHEME = 'pennywise';

export const isNative = (): boolean => Capacitor.isNativePlatform();

/**
 * Where an authentication e-mail link should send the user.
 * Web: this site. Android: a custom scheme that opens the app (the web origin inside the app is https://localhost,
 * which is useless in an e-mail). Every value returned here must be in Supabase > Auth > URL Configuration > Redirect URLs.
 */
export function authRedirectUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  return isNative() ? `${NATIVE_SCHEME}://${clean}` : `${window.location.origin}/${clean}`;
}
