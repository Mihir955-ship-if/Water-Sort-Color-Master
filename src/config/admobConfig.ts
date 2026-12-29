/**
 * Google AdMob Configuration for Water Sort – Color Master (Android).
 *
 * Development / Test IDs are active by default (`isTesting: true`).
 * For production Google Play releases, set `VITE_ADMOB_ENV=production` and
 * supply your production Ad Unit IDs via environment variables (see `.env.example`).
 */

export interface AdMobIds {
  appId: string;
  bannerId: string;
  interstitialId: string;
  rewardedId: string;
}

export interface AdMobRuntimeConfig extends AdMobIds {
  isTesting: boolean;
  testingDevices: string[];
  minLevelsBetweenInterstitials: number;
  interstitialCooldownMs: number;
  rewardHintAmount: number;
}

// Development / Test Android IDs provided for Water Sort – Color Master
export const ADMOB_TEST_IDS: AdMobIds = {
  appId: 'ca-app-pub-7103808736101367~3796027621',
  bannerId: 'ca-app-pub-7103808736101367/1169864281',
  interstitialId: 'ca-app-pub-7103808736101367/3436458640',
  rewardedId: 'ca-app-pub-7103808736101367/8525133791',
};

// Production IDs (configured separately via Vite env vars before release build)
export const ADMOB_PRODUCTION_IDS: AdMobIds = {
  appId: import.meta.env.VITE_ADMOB_APP_ID || ADMOB_TEST_IDS.appId,
  bannerId: import.meta.env.VITE_ADMOB_BANNER_ID || ADMOB_TEST_IDS.bannerId,
  interstitialId: import.meta.env.VITE_ADMOB_INTERSTITIAL_ID || ADMOB_TEST_IDS.interstitialId,
  rewardedId: import.meta.env.VITE_ADMOB_REWARDED_ID || ADMOB_TEST_IDS.rewardedId,
};

const isProductionMode = import.meta.env.VITE_ADMOB_ENV === 'production';

const rawTestingDevices = (import.meta.env.VITE_ADMOB_TESTING_DEVICES || '').trim();
const testingDevices = rawTestingDevices
  ? rawTestingDevices.split(',').map((id: string) => id.trim()).filter(Boolean)
  : [];

const selectedIds = isProductionMode ? ADMOB_PRODUCTION_IDS : ADMOB_TEST_IDS;

export const ADMOB_CONFIG: AdMobRuntimeConfig = {
  ...selectedIds,
  isTesting: !isProductionMode,
  testingDevices,
  minLevelsBetweenInterstitials: 3,
  interstitialCooldownMs: 60_000, // At least 60s between interstitials
  rewardHintAmount: 2,
};
