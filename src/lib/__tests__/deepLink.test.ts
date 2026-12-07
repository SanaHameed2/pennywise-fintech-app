import { describe, it, expect } from 'vitest';
import { parseRecoveryLink } from '../deepLink';

const good = 'pennywise://reset-password#access_token=AAA.BBB.CCC&refresh_token=r-123&expires_in=3600&type=recovery';

describe('parseRecoveryLink (the link another app could also open: be strict)', () => {
  it('accepts exactly the password-reset link Supabase sends', () => {
    expect(parseRecoveryLink(good)).toEqual({ accessToken: 'AAA.BBB.CCC', refreshToken: 'r-123' });
  });

  it.each([
    ['another scheme', 'https://reset-password#access_token=a&refresh_token=b&type=recovery'],
    ['another host', 'pennywise://login#access_token=a&refresh_token=b&type=recovery'],
    ['not a recovery link', 'pennywise://reset-password#access_token=a&refresh_token=b&type=signup'],
    ['missing refresh token', 'pennywise://reset-password#access_token=a&type=recovery'],
    ['missing access token', 'pennywise://reset-password#refresh_token=b&type=recovery'],
    ['tokens in the query string instead of the fragment', 'pennywise://reset-password?access_token=a&refresh_token=b&type=recovery'],
    ['no parameters at all', 'pennywise://reset-password'],
    ['not a URL', 'reset-password'],
    ['empty', ''],
  ])('ignores: %s', (_label, url) => {
    expect(parseRecoveryLink(url)).toBeNull();
  });

  it('ignores absurdly long tokens', () => {
    const long = 'x'.repeat(5000);
    expect(parseRecoveryLink(`pennywise://reset-password#access_token=${long}&refresh_token=r&type=recovery`)).toBeNull();
  });
});
