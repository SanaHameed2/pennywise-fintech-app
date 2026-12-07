import { describe, it, expect, vi, beforeEach } from 'vitest';

const state = { native: false };
vi.mock('../platform', () => ({ isNative: () => state.native, NATIVE_SCHEME: 'pennywise' }));

const listeners: Record<string, (e: any) => void> = {};
const exitApp = vi.fn();
vi.mock('@capacitor/app', () => ({
  App: { addListener: vi.fn(async (name: string, cb: (e: any) => void) => { listeners[name] = cb; }), exitApp: () => exitApp() },
}));
const setStyle = vi.fn(async () => undefined);
const setBackgroundColor = vi.fn(async () => undefined);
vi.mock('@capacitor/status-bar', () => ({ StatusBar: { setStyle, setBackgroundColor }, Style: { Dark: 'DARK' } }));
const hide = vi.fn(async () => undefined);
vi.mock('@capacitor/splash-screen', () => ({ SplashScreen: { hide } }));
const setSession = vi.fn();
vi.mock('../supabaseClient', () => ({ supabase: { auth: { setSession: (...a: unknown[]) => setSession(...a) } } }));

import { initNative } from '../nativeBootstrap';

const GOOD = 'pennywise://reset-password#access_token=AAA&refresh_token=BBB&type=recovery';

beforeEach(() => {
  state.native = true;
  Object.keys(listeners).forEach((k) => delete listeners[k]);
  [exitApp, setStyle, setBackgroundColor, hide, setSession].forEach((m) => m.mockClear());
  setSession.mockResolvedValue({ error: null });
});

describe('initNative', () => {
  it('does nothing in a normal browser', async () => {
    state.native = false;
    await initNative(vi.fn());
    expect(Object.keys(listeners)).toHaveLength(0);
    expect(hide).not.toHaveBeenCalled();
  });

  it('inside the app: dark status bar, back button and deep-link listeners, splash hidden', async () => {
    await initNative(vi.fn());
    expect(setStyle).toHaveBeenCalledWith({ style: 'DARK' });
    expect(setBackgroundColor).toHaveBeenCalledWith({ color: '#050507' });
    expect(Object.keys(listeners).sort()).toEqual(['appUrlOpen', 'backButton']);
    expect(hide).toHaveBeenCalled();
  });

  it('a valid reset link signs the recovery session in and opens the reset screen', async () => {
    const navigate = vi.fn();
    await initNative(navigate);
    listeners.appUrlOpen({ url: GOOD });
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/reset-password'));
    expect(setSession).toHaveBeenCalledWith({ access_token: 'AAA', refresh_token: 'BBB' });
  });

  it('an expired/invalid session sends the user to request a new link', async () => {
    setSession.mockResolvedValue({ error: { message: 'expired' } });
    const navigate = vi.fn();
    await initNative(navigate);
    listeners.appUrlOpen({ url: GOOD });
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/forgot-password'));
  });

  it('ignores links that are not the exact reset link (nothing is signed in, nowhere is navigated)', async () => {
    const navigate = vi.fn();
    await initNative(navigate);
    listeners.appUrlOpen({ url: 'pennywise://login#access_token=a&refresh_token=b&type=recovery' });
    listeners.appUrlOpen({ url: 'https://evil.example/reset-password#access_token=a&refresh_token=b&type=recovery' });
    await new Promise((r) => setTimeout(r, 20));
    expect(setSession).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('Back goes back inside the app, but leaves the app from a root screen', async () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    await initNative(vi.fn());
    window.history.pushState({}, '', '/transactions');
    listeners.backButton({ canGoBack: true });
    expect(back).toHaveBeenCalledTimes(1);
    expect(exitApp).not.toHaveBeenCalled();

    window.history.pushState({}, '', '/dashboard');
    listeners.backButton({ canGoBack: true });
    expect(exitApp).toHaveBeenCalledTimes(1);

    window.history.pushState({}, '', '/transfer');
    listeners.backButton({ canGoBack: false });
    expect(exitApp).toHaveBeenCalledTimes(2);
    back.mockRestore();
    window.history.pushState({}, '', '/');
  });
});
