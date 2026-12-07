import type { CapacitorConfig } from '@capacitor/cli';

// The Android app wraps the same web build (dist/) in a native shell. The applicationId below is PERMANENT once the app
// is published on Google Play: choose your final reverse-domain id before the first upload.
const config: CapacitorConfig = {
  appId: 'com.sana.pennywise',
  appName: 'Pennywise',
  webDir: 'dist',
  backgroundColor: '#050507',
  server: {
    androidScheme: 'https',          // the app is served from https://localhost (secure context, no cleartext)
  },
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 700,
      launchFadeOutDuration: 250,
      backgroundColor: '#050507',
      showSpinner: false,
      androidScaleType: 'CENTER_INSIDE',
    },
  },
};

export default config;
