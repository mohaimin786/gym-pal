/*
  Forkbell as a phone app. The site can be installed from the browser (Chrome's Install app, Safari's Add to
  Home Screen), and there is an Android app file, public/forkbell.apk, built from android/: both open this
  same site, so they update with it. This file keeps the browser's install offer for the Settings page, notes
  whether Forkbell is running as an installed app, and starts the service worker (public/sw.js).
*/
import { create } from 'zustand';

/** Chrome's install offer: prompt() shows its install dialog, once */
interface InstallOffer extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type Platform = 'android' | 'ios' | 'desktop';

const ua = navigator.userAgent;
export const platform: Platform = /Android/i.test(ua)
  ? 'android'
  : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : 'desktop';

/** the Android app file, and how big it is */
export const APK = { href: '/forkbell.apk', size: '0.5\u00a0MB' };

export const useInstall = create<{ offer: InstallOffer | null; installed: boolean; androidApp: boolean }>(() => ({
  offer: null,
  installed: false,
  androidApp: false,
}));

const ANDROID_APP = 'gympal:android-app';

/** the Android app opens /app/?app=android; the flag lasts while the app stays open */
function inAndroidApp() {
  try {
    if (new URLSearchParams(location.search).get('app') === 'android' || document.referrer.startsWith('android-app://')) {
      sessionStorage.setItem(ANDROID_APP, '1');
    }
    return sessionStorage.getItem(ANDROID_APP) === '1';
  } catch {
    return false;
  }
}

const standalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function setUpInstall() {
  const androidApp = inAndroidApp();
  useInstall.setState({ androidApp, installed: androidApp || standalone() });
  addEventListener('beforeinstallprompt', (e) => {
    // keep the offer for the Install button in Settings (this also stops Chrome's own install bar)
    e.preventDefault();
    useInstall.setState({ offer: e as InstallOffer });
  });
  addEventListener('appinstalled', () => useInstall.setState({ offer: null, installed: true }));
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }
}

/** Shows the browser's install dialog. True if it was installed; null if the browser has no offer to show. */
export async function installApp(): Promise<boolean | null> {
  const offer = useInstall.getState().offer;
  if (!offer) return null;
  try {
    await offer.prompt();
    const { outcome } = await offer.userChoice;
    useInstall.setState({ offer: null, ...(outcome === 'accepted' ? { installed: true } : {}) });
    return outcome === 'accepted';
  } catch {
    useInstall.setState({ offer: null });
    return null;
  }
}
