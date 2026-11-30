import { describe, it, expect } from 'vitest';
import { scriptLang, spokenNumber } from '../lang';

describe('scriptLang (which voice should read user-typed text)', () => {
  it('Latin text is English, so an Urdu voice does not mangle "SANA"', () => {
    expect(scriptLang('SANA')).toBe('en');
    expect(scriptLang('Standard Chartered')).toBe('en');
  });
  it('Arabic-script text is Urdu', () => {
    expect(scriptLang('عائشہ خان')).toBe('ur');
    expect(scriptLang('حبیب بینک')).toBe('ur');
  });
  it('mixed or letter-less text inherits the page language (no guessing)', () => {
    expect(scriptLang('Ayesha عائشہ')).toBeUndefined();
    expect(scriptLang('1234')).toBeUndefined();
    expect(scriptLang('')).toBeUndefined();
  });
});

describe('spokenNumber', () => {
  it('drops a trailing .00 but keeps real decimals', () => {
    expect(spokenNumber('2,000.00')).toBe('2,000');
    expect(spokenNumber('2,000.50')).toBe('2,000.50');
    expect(spokenNumber('0.00')).toBe('0');
  });
});
