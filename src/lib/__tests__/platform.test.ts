import { describe, it, expect, vi, beforeEach } from 'vitest';

const isNativePlatform = vi.fn(() => false);
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => isNativePlatform() } }));

import { authRedirectUrl, isNative, NATIVE_SCHEME } from '../platform';

beforeEach(() => isNativePlatform.mockReturnValue(false));

describe('authRedirectUrl', () => {
  it('web: points back at this site', () => {
    expect(isNative()).toBe(false);
    expect(authRedirectUrl('reset-password')).toBe(`${window.location.origin}/reset-password`);
    expect(authRedirectUrl('/reset-password')).toBe(`${window.location.origin}/reset-password`);
  });

  it('Android app: uses the custom scheme that opens the app (https://localhost is useless in an e-mail)', () => {
    isNativePlatform.mockReturnValue(true);
    expect(authRedirectUrl('reset-password')).toBe(`${NATIVE_SCHEME}://reset-password`);
    expect(authRedirectUrl('/reset-password')).toBe('pennywise://reset-password');
  });
});
