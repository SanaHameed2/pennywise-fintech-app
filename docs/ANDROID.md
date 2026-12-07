# Pennywise for Android

The Android app is the existing web app (`dist/`) running inside a native shell built with **Capacitor 8**. One codebase,
one set of tests; the shell adds the things a phone app needs (icon, splash, status bar, Back button, e-mail deep links).

## Why Capacitor (and not a rewrite)

| | Capacitor (chosen) | React Native | Kotlin + Compose |
|---|---|---|---|
| Reuses the tested React code, i18n (English/Urdu RTL), accessibility work, server-side money rules | all of it | logic only, UI rewritten | logic rewritten too |
| Time to a Play Store build | days | weeks | weeks to months |
| TalkBack | works through the WebView (the page's ARIA is what is read) | native | native, best control |
| Biggest risk | "it is a web view" perception; needs real-device TalkBack testing | a second UI to keep in step | two codebases |

The money rules live in PostgreSQL, so none of this changes the security model. If you later want a fully native client, it can call the same
RPCs (`execute_transfer`, `get_insights`, ...) unchanged.

## Prerequisites

Node 22+, JDK 21, Android Studio (SDK 36). minSdk is 24 (Android 7.0).

## Everyday commands

```bash
npm run android:sync     # build the web app and copy it into android/
npm run android:open     # open the project in Android Studio, then press Run on a device or emulator
npm run android:run      # sync, then build and launch on a connected device
```

Command-line APK (no Android Studio window): `cd android && ./gradlew assembleDebug` (`gradlew.bat` on Windows), output in
`android/app/build/outputs/apk/debug/`. The **Android** GitHub Action does exactly this on every relevant push and uploads the APK as an artifact,
so you can install it from the Actions tab.

## What is native-only

| Code | Purpose |
|---|---|
| `src/lib/platform.ts` | `isNative()` and `authRedirectUrl()` (e-mail links must open the app, not `https://localhost`) |
| `src/lib/nativeBootstrap.ts` | dark status bar, splash hide, hardware Back (leaves the app only from a root screen), deep-link listener |
| `src/lib/deepLink.ts` | strict parser for `pennywise://reset-password#access_token=...&type=recovery`; anything else is ignored |
| `AndroidManifest.xml` | `pennywise://reset-password` intent filter, `allowBackup=false`, no cleartext traffic, no cloud/device backup rules |
| `capacitor.config.ts` | app id, name, splash, `https` scheme |

The service worker is **not** registered inside the app (the files are already bundled; a second cache layer would only risk stale code after an update).

## One-time Supabase setting

Authentication > URL Configuration > Redirect URLs: add `pennywise://reset-password` (keep the web URL too). Without it the reset e-mail opened from the
app is rejected. Test the routing without e-mail: `adb shell am start -a android.intent.action.VIEW -d "pennywise://reset-password#access_token=x&refresh_token=y&type=recovery"`
(fake tokens are rejected by Supabase, so the app returns to "Request a new link"; a real link opens "Choose a new password").

## Before the first Play Store upload

- [ ] **Application id** (`app.pennywise.wallet` in `capacitor.config.ts` and `android/app/build.gradle`) is permanent after publishing. Choose your final one now.
- [ ] Create an **upload keystore**, back it up in two places, and never commit it (`*.jks` and `*.keystore` are git-ignored). Use Play App Signing.
- [ ] Bump `versionCode` (integer, must rise every upload) and `versionName` in `android/app/build.gradle`.
- [ ] Build a release bundle: Android Studio > Build > Generate Signed Bundle (AAB).
- [ ] Store listing: say clearly that **money is simulated and the app is not a bank**. A finance-looking app without this risks a "misleading" rejection.
- [ ] Play Console forms: Data safety, the financial-features declaration, content rating, and a privacy-policy URL (the About page covers the content; publish it at a stable URL).
- [ ] Run the screen-reader checklist on a **real Android phone with TalkBack** (`docs/SCREEN_READER_CHECKLIST.md`).

## Security notes

- Session tokens live in the WebView's private storage (not backed up, not readable by other apps). Hardware-backed secure storage would be a further step.
- The PIN and the authenticator-code checks happen on the server, so a rooted phone cannot skip them.
- Optional later: block screenshots and the recents preview with `FLAG_SECURE` (it also blocks your own screen recordings, so keep it off while demoing), and add a biometric app lock.

## What is verified, and what is not

| | Status |
|---|---|
| Web app, all tests (unit, database, browser) | passing |
| Deep-link parser and native bootstrap logic | unit-tested (strict rejection of wrong schemes/hosts, Back-button rules) |
| Gradle project generated, web build copied in, manifest hardened | done; `cap sync` succeeds |
| **APK actually compiled and installed on a phone/emulator** | **not done in the authoring environment**: the Android SDK was not available. The Android workflow compiles it; install the artifact and run the checklist above. |
| TalkBack, real devices, Play Store review | not done |
