// src/utils/lang.ts
// Which language should a screen reader use for a piece of USER-ENTERED text (a name, a bank, a note)?
// The page language is the wrong guess: "SANA" inside an Urdu page would be read with Urdu phonetics, and an
// Urdu name inside an English page would be skipped or spelled. Decide from the script instead.

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LATIN_LETTER = /[A-Za-z]/;

/** 'ur' for Arabic-script text, 'en' for Latin-script text, undefined (inherit the page language) otherwise. */
export function scriptLang(text: string): 'ur' | 'en' | undefined {
  const arabic = ARABIC_SCRIPT.test(text);
  const latin = LATIN_LETTER.test(text);
  if (arabic && !latin) return 'ur';
  if (latin && !arabic) return 'en';
  return undefined;
}

/** "2,000.00" -> "2,000" for speech; keeps real decimals ("2,000.50"). */
export function spokenNumber(formatted: string): string {
  return formatted.replace(/\.00$/, '');
}
