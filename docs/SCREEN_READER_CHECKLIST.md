# Screen reader verification checklist (TalkBack, VoiceOver, a real user)

Short on purpose. One scenario, three environments. Record results in `docs/ACCESSIBILITY_TESTING.md` (table at the top).
Write down failures as carefully as passes. "Not available" is a valid result.

## Before you start (2 minutes)

- [ ] Note the device, OS version, browser, screen reader and **which speech voices are installed** (is there an Urdu voice? which?).
- [ ] Use the live demo, a fresh guest session, English first.
- [ ] Screen recording **with audio** on (or the screen reader's text output visible), no editing.

## The scenario (same for every environment)

1. Open **Transfer**. Choose a beneficiary, enter an amount (try `2000`), continue to the PIN step.
2. Type two PIN digits.
3. Switch language to Urdu, then back to English.
4. Finish the transfer.

## What to check

| # | Check | TalkBack (Android) | VoiceOver (iOS) | Real user |
|---|---|---|---|---|
| 1 | The step is announced when it appears ("Step 3 of 4 ...") |  |  |  |
| 2 | Recipient, bank and amount can be read again after the switch without restarting |  |  |  |
| 3 | Amount is spoken as a clear sentence ("2,000 rupees" / "2,000 روپے"), not "R S dot" |  |  |  |
| 4 | IBAN is spoken as "ending in 6702", not a string of "bullet" |  |  |  |
| 5 | A Latin name (e.g. "SANA") is not read with Urdu phonetics in the Urdu page |  |  |  |
| 6 | "Language changed to Urdu." is heard even without an Urdu voice |  |  |  |
| 7 | Focus after the switch: where is it? (the PIN digit you were on is the goal) |  |  |  |
| 8 | The two typed PIN digits are still there |  |  |  |
| 9 | The language button is not announced as "speech not supported" in English |  |  |  |
| 10 | Receipt: reference, amount, new balance are all readable |  |  |  |
| 11 | Could the task be finished without sighted help? What was the hardest moment? |  |  |  |

Mark each cell: **Pass / Fail / Not available (say why)**. Add one sentence for every Fail.

## Platform notes

- **TalkBack:** Settings, Accessibility, TalkBack. Text-to-speech output is under *Settings, System, Languages, Text-to-speech*; check whether an Urdu voice is listed. Test in Chrome. Swipe right/left to move by element, double-tap to activate.
- **VoiceOver:** Settings, Accessibility, VoiceOver. Voices are under *Spoken Content, Voices*; check whether Urdu is listed. Test in Safari. Use the rotor for Headings and Form controls.
- Treat voice availability as a result, not a failure of the page: if no Urdu voice exists, record that and judge the English announcement and the English-first behaviour instead.

## Session with a real screen-reader user (30 minutes)

- [ ] Ask for consent to record, and say that the app is being tested, not the person.
- [ ] Use their own device and settings. Do not install or reconfigure anything.
- [ ] Give the task ("send Rs. 2,000 to a saved recipient"), not the steps. Do not help unless they ask or are stuck for over two minutes.
- [ ] Ask them to think aloud. Note exact words they use for anything confusing.
- [ ] At the end ask: what was easiest, what was hardest, what would you change first?
- [ ] Offer fair compensation for their time and expertise.
- [ ] Log the session in the table (use a first name or an anonymous label unless they agree to be named).

## Pass criteria for calling the language switch "tested"

Checks 2, 3, 6, 7 and 8 are Pass on at least one platform **and** the real-user session finished the task. Anything less: say exactly what was tested.
