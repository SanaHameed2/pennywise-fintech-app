// src/lib/nativeBootstrap.ts
// Everything that only makes sense inside the Android app. Plugins are imported lazily, so the web bundle never loads them.
import { isNative } from './platform';
import { parseRecoveryLink } from './deepLink';
import { supabase } from './supabaseClient';

const ROOT_PATHS = ['/', '/dashboard', '/login'];

export async function initNative(navigate: (path: string) => void): Promise<void> {
  if (!isNative()) return;

  const [{ App }, { StatusBar, Style }, { SplashScreen }] = await Promise.all([
    import('@capacitor/app'),
    import('@capacitor/status-bar'),
    import('@capacitor/splash-screen'),
  ]);

  // Dark app: light status-bar icons on the app background colour
  await StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined);
  await StatusBar.setBackgroundColor({ color: '#050507' }).catch(() => undefined);

  // Hardware / gesture Back: go back inside the app, and leave the app only from a root screen
  await App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && !ROOT_PATHS.includes(window.location.pathname)) window.history.back();
    else void App.exitApp();
  });

  // Password-reset link opened from the e-mail app
  await App.addListener('appUrlOpen', ({ url }) => {
    const link = parseRecoveryLink(url);
    if (!link) return;
    void supabase.auth
      .setSession({ access_token: link.accessToken, refresh_token: link.refreshToken })
      .then(({ error }) => navigate(error ? '/forgot-password' : '/reset-password'));
  });

  await SplashScreen.hide().catch(() => undefined);
}
