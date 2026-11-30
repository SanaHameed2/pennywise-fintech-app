# Accessibility testing log

Automated tools (axe, ESLint `jsx-a11y`, the Playwright suite) catch roughly a third of real accessibility problems.
They cannot tell you what a screen reader *says*, whether the order makes sense, or whether a task is *usable*.
This file separates **what is verified automatically** from **what a human has tested**, and is meant to be
filled in honestly, including the failures.

## Verified automatically on every change

- axe (WCAG 2.2 A/AA + best practices, including colour contrast) on every page, in English and Urdu, in real Chromium.
- Keyboard-only transfer flow, focus after each step, skip link, notification menu with Escape, tabs with arrow keys.
- Language switch mid-transfer keeps the recipient, amount, PIN digits and focus (`tests/e2e/language-switch.spec.ts`).
- Urdu detection from `ur-PK`, right-to-left document, `lang`/`dir` attributes.

Step-by-step checklist for TalkBack, VoiceOver and a real-user session: [SCREEN_READER_CHECKLIST.md](SCREEN_READER_CHECKLIST.md).

## Verified by a human (fill in; leave blank what you have not done)

| Date | Tester | Tool + version | Browser / OS | Scenario | Result | Notes / what broke |
|---|---|---|---|---|---|---|
|  |  | NVDA 20xx.x | Chrome, Windows | Login, then Transfer, English |  |  |
| 2026-11-26 | Sana | NVDA | Chrome, Windows 10 | **Language switch on the PIN / review step** (see below) | Partial / Issues found | **Announced:** NVDA reported Urdu speech synthesis not supported and announced digit/protected-blank cues (`digit 3 of 6 entered protected blank`, `star`). **Focus:** Focus shifted away from the PIN input toward navigation/header controls on language switch instead of staying on the PIN input. **Data preserved:** Beneficiary (`SANA`), bank (`DubaiIslamic`), IBAN (`PK36...6702`), amount (`Rs. 2,000.00`), and note (`for book purchase`) stayed intact; transfer completed after finishing PIN. |
| 2026-11-30 | Sana | NVDA | Chrome, Windows 10 | **Language switch re-test on the PIN / review step** (live Vercel build) | Partial / Verified in part | **Announced:** NVDA announced `"Language change to Urdu"` without a `"speech not supported"` error on the toggle. **Amount read-back:** NVDA read the amount as `"pkr 2000"` instead of a plain sentence like `"2,000 rupees"` / `"2,000 روپے"` (Check 3). **Focus & data:** Two typed PIN digits (`1, 2`) and transfer details (`SANA`, `DubaiIslamic`, `PK36...6702`, `Rs. 2,000.00`) remained intact and the transfer completed (`PW-CBF-41B4E27`, new balance `Rs. 34,400.00`); exact post-switch focus position and IBAN/name read-back still need a dedicated check. |
|  |  | TalkBack | Chrome, Android | Transfer |  |  |
|  |  | VoiceOver | Safari, iOS | Transfer |  |  |
|  |  | (a real screen-reader user) |  | Transfer, Settings |  |  |

### Script for the language-switch scenario

1. Start NVDA. Open `/transfer` in English. Using only the keyboard, choose a beneficiary, enter an amount, reach the PIN step.
2. Type two PIN digits. Move to the language button and press Enter.
3. Note, in order: what is announced; where focus is; whether the Urdu voice speaks (see "Known limits");
   whether recipient, amount and currency can be read again; whether anything had to be re-entered.
4. Finish the transfer. Note anything confusing.

## Known limits (true today)

- Windows does not include an Urdu text-to-speech voice by default. If none is installed, NVDA reads Urdu text with an English voice,
  which is not a bug in the page but is a real barrier for the user. Say so in any demo.
- Amounts, masked IBANs and names: the visual form is hidden from assistive technology and a plain sentence is read instead
  ("2,000 rupees" / "2,000 روپے", "ending in 6702"); names keep the language of their script. In the 2026-11-30 NVDA re-test,
  the amount was announced as `"pkr 2000"`, while IBAN and name read-back still need dedicated verification across real voices.
- Charts are decorative to assistive technology; the same numbers are available as a hidden table.
- The `description` of server-created transactions ("Transfer to ...") is stored in English.

## How to report a problem

Open an issue with: assistive technology and version, browser, OS, the page, what you expected and what happened.

## Findings from the 2026-11-26 NVDA session, and what changed

| # | What was observed | Cause | Change made | Status |
|---|---|---|---|---|
| 1 | After switching language, focus was in the header, not on the PIN input | The toggle is in the header, so the user had to leave the form to reach it, and nothing returned them | When the toggle is activated **from the keyboard**, focus now goes back to the control the user was last working on in the page (the PIN digit). A mouse click does not move focus. | Fixed in code and covered by unit + E2E tests. **Partially re-tested on 2026-11-30** (PIN digits preserved and completed; exact post-switch focus landing still needs a dedicated keyboard-only check). |
| 2 | NVDA said Urdu speech synthesis is not supported | No Urdu voice installed. But two parts were avoidable: the language button was spoken with an Urdu `lang`, and the language-change message was Urdu-only, so these users never heard it | The button is now named by the English word "Urdu" (the Urdu script is a visual cue only and hidden from assistive tech). The announcement is bilingual: an English sentence first, then Urdu. | **Verified on 2026-11-30 NVDA re-test:** NVDA announced `"Language change to Urdu"` cleanly. |
| 3 | NVDA read "digit 3 of 6 entered protected blank" and "star" | The PIN boxes are password-type fields, so NVDA reports protected characters. This is NVDA's normal behaviour for hidden input and is appropriate for a PIN | None | Expected, not a defect. Worth mentioning in the video so viewers are not confused. |
| 4 | Beneficiary, bank, IBAN, amount and note were all preserved and the transfer completed | n/a | None | **Re-confirmed on 2026-11-30 NVDA re-test.** |

### Re-test checklist (same scenario, after the changes above)

- [x] Reach the PIN step, type two digits, trigger the language switch, and finish the transfer (verified on 2026-11-30).
- [ ] Keyboard-only: verify exact focus landing returns to the active PIN digit (not header/navigation).
- [x] You hear "Language changed to Urdu." even without an Urdu voice (`"Language change to Urdu"` heard on 2026-11-30).
- [x] Focusing/activating the language button in English no longer triggers "speech not supported" (2026-11-30).
- [ ] Dedicated read-back check for amount sentence (`"2,000 rupees"` vs `"pkr 2000"`), IBAN (`"ending in 6702"`), and Latin name (`"SANA"`).

### Urdu speech on Windows (to try; unconfirmed)

Windows has no Urdu voice by default. NVDA bundles the eSpeak NG synthesizer, which lists Urdu among its languages
(NVDA Settings, Speech, Synthesizer). Quality varies and this has not been confirmed on your machine. If it works,
record the demo with it and say which voice was used; if not, say plainly that Urdu speech was not available.