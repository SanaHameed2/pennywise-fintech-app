// src/components/Spoken.tsx
// Visual text and spoken text are not always the same thing.
//   "Rs. 2,000.00" is fine to look at, but a text-to-speech voice has to guess how to read "Rs." and ".00",
//   and an Urdu voice reading Latin abbreviations is where English/Urdu pronunciation clashes happen.
//   "PK36••••••••••••6702" is read as a string of "bullet"s.
// So the visual form is hidden from assistive technology and a plain, page-language sentence is read instead.
import { useTranslation } from 'react-i18next';
import { formatMoney } from '../utils/money';
import { normalizeIban, maskIban } from '../utils/iban';
import { scriptLang, spokenNumber } from '../utils/lang';

/** Amount: shows "Rs. 2,000.00", speaks "2,000 rupees" / "2,000 روپے" in the page language. */
export function SpokenMoney({ value }: { value: number | string }) {
  const { t } = useTranslation();
  const formatted = formatMoney(value);
  return (
    <>
      <span aria-hidden="true"><bdi dir="ltr" lang="en">Rs. {formatted}</bdi></span>
      <span className="sr-only">{t('a11y.rupees', { amount: spokenNumber(formatted) })}</span>
    </>
  );
}

/** Masked IBAN: shows "PK36••••6702", speaks "ending in 6702" (the label already says IBAN). */
export function SpokenIban({ iban }: { iban: string }) {
  const { t } = useTranslation();
  const last4 = normalizeIban(iban).slice(-4);
  return (
    <>
      <span aria-hidden="true"><bdi dir="ltr" lang="en">{maskIban(iban)}</bdi></span>
      <span className="sr-only">{t('a11y.ibanEnding', { last4 })}</span>
    </>
  );
}

/** Free text typed by the user (names, banks, notes): language by script, direction by content. */
export function UserText({ text, className }: { text: string; className?: string }) {
  return <span lang={scriptLang(text)} dir="auto" className={className}>{text}</span>;
}
