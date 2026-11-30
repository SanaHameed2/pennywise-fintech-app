Pennywise update pack 2 (focus hand-back, spoken read-back, screen reader checklist)

Extract INTO your project folder, replace existing files. 13 files. This pack assumes you already applied
pennywise-update-2026-11-27.zip (it changes LanguageToggle.tsx again).

Behaviour:
  src/components/LanguageToggle.tsx   focus hand-back only on the same page; falls back to the step heading
  src/components/Spoken.tsx           NEW: amounts/IBAN spoken as plain sentences; names tagged by script
  src/utils/lang.ts                   NEW: script detection + spoken number helper
  src/app/pages/TransferWizard.tsx    uses the above on the beneficiary card, amount step, review step, receipt
  src/locales/en.json, ur.json        two new strings (a11y.rupees, a11y.ibanEnding)

Tests:
  src/components/__tests__/LanguageToggle.test.tsx, Spoken.test.tsx
  src/utils/__tests__/lang.test.ts
  tests/e2e/language-switch.spec.ts

Docs:
  docs/SCREEN_READER_CHECKLIST.md     NEW: TalkBack, VoiceOver, real-user checklist
  docs/ACCESSIBILITY_TESTING.md, CHANGELOG.md

Then run:  npm run verify   (and npm run test:e2e)
