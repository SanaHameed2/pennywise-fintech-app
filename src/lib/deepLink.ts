// src/lib/deepLink.ts
// Parses the link Supabase sends back to the app after a password-reset e-mail:
//   pennywise://reset-password#access_token=...&refresh_token=...&type=recovery
// Deliberately strict: another app (or a crafted link) can open this scheme too, so anything that is not exactly
// this shape is ignored. Tokens are never logged.
import { NATIVE_SCHEME } from './platform';

export interface RecoveryLink { accessToken: string; refreshToken: string }

const MAX_TOKEN_LENGTH = 4096;

export function parseRecoveryLink(raw: string): RecoveryLink | null {
  let url: URL;
  try { url = new URL(raw); } catch { return null; }
  if (url.protocol !== `${NATIVE_SCHEME}:`) return null;
  if (url.hostname !== 'reset-password') return null;

  const params = new URLSearchParams(url.hash.replace(/^#/, ''));
  const accessToken = params.get('access_token') ?? '';
  const refreshToken = params.get('refresh_token') ?? '';
  if (params.get('type') !== 'recovery') return null;
  if (!accessToken || !refreshToken) return null;
  if (accessToken.length > MAX_TOKEN_LENGTH || refreshToken.length > MAX_TOKEN_LENGTH) return null;
  return { accessToken, refreshToken };
}
