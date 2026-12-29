# Water Sort – Color Master · Capacitor 8, AdMob & Android APK Guide

> **Important:** No `.apk` file has been built inside this web preview environment. Follow the steps below locally with Node.js and Android Studio to generate and test the real Android APK with native Google Mobile Ads SDK.

---

## 1. Installed Packages

This project already includes the Capacitor 8 compatible AdMob plugin:
- `@capacitor/core@^8.0.0`
- `@capacitor-community/admob@^8.0.0`

Install the Android platform and CLI locally:

```bash
npm install
npm install --save-dev @capacitor/cli@8
npm install @capacitor/android@8 @capacitor/splash-screen@8 @capacitor/status-bar@8
```

---

## 2. Build & Create the Native Android Project

```bash
# Build production web bundle into dist/
npm run build

# Generate native android/ project using capacitor.config.ts
npx cap add android

# Sync web assets and Capacitor 8 plugins
npx cap sync android
```

---

## 3. Configure `AndroidManifest.xml`

Copy the configuration from `android-template/AndroidManifest.xml` into:
`android/app/src/main/AndroidManifest.xml`

Verify these required entries are present:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="com.google.android.gms.permission.AD_ID" />

<application ...>
    <meta-data
        android:name="com.google.android.gms.ads.APPLICATION_ID"
        android:value="ca-app-pub-7103808736101367~3796027621" />

    <activity
        android:name=".MainActivity"
        android:screenOrientation="portrait"
        ...>
```

---

## 4. Configured Google AdMob IDs & Modes

Configured in `src/config/admobConfig.ts` (development/test mode active by default):

| Format | Configured Android ID |
| --- | --- |
| App ID | `ca-app-pub-7103808736101367~3796027621` |
| Adaptive Banner (Home) | `ca-app-pub-7103808736101367/1169864281` |
| Interstitial (Level Transition) | `ca-app-pub-7103808736101367/3436458640` |
| Rewarded Video (Extra Hints) | `ca-app-pub-7103808736101367/8525133791` |

> **Important safety tip for testing:** When `VITE_ADMOB_ENV=test` (default), `initializeForTesting: true` and `isTesting: true` are passed to the SDK. If you test on a physical Android phone with your own AdMob publisher IDs, copy your device's hashed test ID from Android Studio Logcat (`Use RequestConfiguration.Builder().setTestDeviceIds(...)`) into `VITE_ADMOB_TESTING_DEVICES` in `.env` so test impressions never trigger invalid traffic.

### Switching to Production Before Google Play Release

1. Create `.env.production` (or set environment variables):
   ```env
   VITE_ADMOB_ENV=production
   VITE_ADMOB_APP_ID=ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY
   VITE_ADMOB_BANNER_ID=ca-app-pub-XXXXXXXXXXXXXXXX/BBBBBBBBBB
   VITE_ADMOB_INTERSTITIAL_ID=ca-app-pub-XXXXXXXXXXXXXXXX/IIIIIIIIII
   VITE_ADMOB_REWARDED_ID=ca-app-pub-XXXXXXXXXXXXXXXX/RRRRRRRRRR
   ```
2. Update `com.google.android.gms.ads.APPLICATION_ID` in `android/app/src/main/AndroidManifest.xml` to match `VITE_ADMOB_APP_ID`.
3. Set `initializeForTesting: false` in `capacitor.config.ts`.
4. Rebuild and sync:
   ```bash
   npm run build && npx cap sync android
   ```

---

## 5. How AdMob Behaves in the App

- **Web Preview:** No fake HTML banners and no simulated rewarded buttons are shown. Rewarded ad actions gracefully report that live ads run on native Android.
- **Adaptive Banner (`BannerAdSize.ADAPTIVE_BANNER`):** Displayed exclusively on the Home Screen (`BOTTOM_CENTER`), dynamically reserving bottom padding from `BannerAdPluginEvents.SizeChanged` so controls are never overlapped. Automatically hidden when entering gameplay or secondary screens.
- **Interstitial Ads:** Preloaded in the background after completion and shown **strictly when tapping Next Level** — never interrupting active pouring. Protected by both a 3-level gap and a 60-second cooldown.
- **Rewarded Video Ads:** Accessible optionally from the Pause menu or when hints reach 0. Grants `+2 Hints` **only after `RewardAdPluginEvents.Rewarded` confirms completion**.
- **Consent (UMP):** Runs `AdMob.requestConsentInfo()` and displays Google's consent form when `status === REQUIRED`. Adds a **Manage Consent Form** button inside Settings when `privacyOptionsRequirementStatus === REQUIRED`.
- **Offline Play:** All 500 levels, Daily Challenges, hints, undo/restart, sound, haptics, and local saves work 100% offline. Ad calls skip silently when offline.

---

## 6. Firebase Android Setup (Optional Online Sync & Leaderboard)

1. Register Android package `com.water.sort.colormaster` in your Firebase project (`mindful-rider-cq6d2`).
2. Add your debug/release SHA-1 and SHA-256 certificates.
3. Download `google-services.json` into `android/app/google-services.json`.

---

## 7. Generate App Icon & Build APK

1. Save `src/assets/images/app_logo_icon_1798520505041.jpg` as a 1024×1024 PNG at `resources/icon.png` and generate Android launcher icons:
   ```bash
   npx @capacitor/assets generate --android
   ```
2. Open Android Studio:
   ```bash
   npx cap open android
   ```
3. Wait for Gradle sync, then choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Debug APK path: `android/app/build/outputs/apk/debug/app-debug.apk`.
5. Install on a connected Android device with USB debugging enabled or transfer the APK directly to test adaptive banner layout, UMP consent, interstitial pacing, rewarded hints, offline mode, and English/Bengali UI.
