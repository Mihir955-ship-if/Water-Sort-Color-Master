import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents,
  MaxAdContentRating,
  RewardAdPluginEvents,
  type AdMobBannerSize,
  type AdMobError,
  type AdMobRewardItem,
  type AdmobConsentInfo,
} from '@capacitor-community/admob';
import { ADMOB_CONFIG } from '../config/admobConfig';

export { ADMOB_CONFIG };

export type RewardedAdOutcome =
  | { status: 'rewarded'; amount: number }
  | { status: 'dismissed' }
  | { status: 'offline' }
  | { status: 'unavailable' }
  | { status: 'no_consent' }
  | { status: 'error'; message: string };

type BannerHeightListener = (heightPx: number) => void;

class AdMobService {
  private initialized = false;
  private initPromise: Promise<boolean> | null = null;
  private consentInfo: AdmobConsentInfo | null = null;
  private personalizedAds = false;
  private bannerVisible = false;
  private bannerHeightPx = 0;
  private bannerListeners = new Set<BannerHeightListener>();

  private interstitialLoaded = false;
  private interstitialLoading = false;
  private lastInterstitialShownAt = 0;

  private rewardedLoaded = false;
  private rewardedLoading = false;

  private listenerHandles: PluginListenerHandle[] = [];

  public isNativeAndroid(): boolean {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  }

  public isBannerActive(): boolean {
    return this.isNativeAndroid() && this.bannerVisible;
  }

  public getBannerHeightPx(): number {
    return this.bannerHeightPx;
  }

  public subscribeBannerHeight(listener: BannerHeightListener): () => void {
    this.bannerListeners.add(listener);
    listener(this.bannerHeightPx);
    return () => {
      this.bannerListeners.delete(listener);
    };
  }

  private emitBannerHeight(height: number) {
    this.bannerHeightPx = Math.max(0, Math.round(height));
    this.bannerListeners.forEach((fn) => fn(this.bannerHeightPx));
  }

  public canShowPrivacyOptions(): boolean {
    return (
      this.isNativeAndroid() &&
      this.consentInfo?.privacyOptionsRequirementStatus === 'REQUIRED'
    );
  }

  public canRequestAds(): boolean {
    if (!this.isNativeAndroid() || !this.initialized) return false;
    if (!navigator.onLine) return false;
    return this.consentInfo ? this.consentInfo.canRequestAds : true;
  }

  /**
   * Initializes Google Mobile Ads SDK on native Android, registers error &
   * lifecycle listeners, and executes UMP consent flow where required.
   * Returns false safely on web preview or while offline.
   */
  public async initialize(userPersonalizedPreference: boolean | null): Promise<boolean> {
    this.personalizedAds = userPersonalizedPreference === true;

    if (!this.isNativeAndroid()) {
      return false;
    }
    if (this.initialized) {
      return true;
    }
    if (!navigator.onLine) {
      return false;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        await this.attachCoreListeners();

        await AdMob.initialize({
          initializeForTesting: ADMOB_CONFIG.isTesting,
          testingDevices:
            ADMOB_CONFIG.testingDevices.length > 0
              ? ADMOB_CONFIG.testingDevices
              : undefined,
          maxAdContentRating: MaxAdContentRating.General,
        });

        this.initialized = true;

        // Run Google UMP consent check where legally required (EEA/UK/etc.)
        await this.syncConsentInfo();

        // Warm up interstitial and rewarded ads silently in background
        if (this.canRequestAds()) {
          this.preloadInterstitial().catch(() => {});
          this.preloadRewarded().catch(() => {});
        }
        return true;
      } catch (err) {
        console.warn('[AdMob] Initialization failed gracefully:', err);
        this.initialized = false;
        return false;
      } finally {
        this.initPromise = null;
      }
    })();

    return this.initPromise;
  }

  public setPersonalizedPreference(personalized: boolean) {
    this.personalizedAds = personalized;
  }

  private async attachCoreListeners(): Promise<void> {
    if (this.listenerHandles.length > 0) return;

    const handles = await Promise.all([
      AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size: AdMobBannerSize) => {
        if (this.bannerVisible) {
          this.emitBannerHeight(size.height || 0);
        }
      }),
      AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (error: AdMobError) => {
        console.warn('[AdMob] Banner failed to load:', error?.message);
        this.bannerVisible = false;
        this.emitBannerHeight(0);
      }),
      AdMob.addListener(InterstitialAdPluginEvents.Loaded, () => {
        this.interstitialLoaded = true;
        this.interstitialLoading = false;
      }),
      AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, (error: AdMobError) => {
        console.warn('[AdMob] Interstitial failed to load:', error?.message);
        this.interstitialLoaded = false;
        this.interstitialLoading = false;
      }),
      AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, (error: AdMobError) => {
        console.warn('[AdMob] Interstitial failed to show:', error?.message);
        this.interstitialLoaded = false;
      }),
      AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
        this.interstitialLoaded = false;
        this.preloadInterstitial().catch(() => {});
      }),
      AdMob.addListener(RewardAdPluginEvents.Loaded, () => {
        this.rewardedLoaded = true;
        this.rewardedLoading = false;
      }),
      AdMob.addListener(RewardAdPluginEvents.FailedToLoad, (error: AdMobError) => {
        console.warn('[AdMob] Rewarded ad failed to load:', error?.message);
        this.rewardedLoaded = false;
        this.rewardedLoading = false;
      }),
      AdMob.addListener(RewardAdPluginEvents.FailedToShow, (error: AdMobError) => {
        console.warn('[AdMob] Rewarded ad failed to show:', error?.message);
        this.rewardedLoaded = false;
      }),
      AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
        this.rewardedLoaded = false;
        this.preloadRewarded().catch(() => {});
      }),
    ]);

    this.listenerHandles.push(...handles);
  }

  public async syncConsentInfo(): Promise<AdmobConsentInfo | null> {
    if (!this.isNativeAndroid() || !navigator.onLine) return null;
    try {
      let info = await AdMob.requestConsentInfo();
      if (
        info.isConsentFormAvailable &&
        info.status === AdmobConsentStatus.REQUIRED
      ) {
        info = await AdMob.showConsentForm();
      }
      this.consentInfo = info;
      return info;
    } catch (err) {
      console.warn('[AdMob] UMP consent check failed gracefully:', err);
      return null;
    }
  }

  public async showPrivacyOptionsForm(): Promise<boolean> {
    if (!this.isNativeAndroid() || !navigator.onLine) return false;
    try {
      await AdMob.showPrivacyOptionsForm();
      this.consentInfo = await AdMob.requestConsentInfo();
      return true;
    } catch (err) {
      console.warn('[AdMob] Privacy options form unavailable:', err);
      return false;
    }
  }

  /**
   * Shows an adaptive anchored banner at the bottom of the Home Screen only.
   * Never rendered on web preview and never overlaps active gameplay.
   */
  public async showHomeBanner(): Promise<boolean> {
    if (!this.isNativeAndroid()) return false;
    if (!this.initialized) {
      const ok = await this.initialize(this.personalizedAds);
      if (!ok) return false;
    }
    if (!this.canRequestAds()) return false;
    if (this.bannerVisible) return true;

    try {
      await AdMob.showBanner({
        adId: ADMOB_CONFIG.bannerId,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: ADMOB_CONFIG.isTesting,
        npa: !this.personalizedAds,
      });
      this.bannerVisible = true;
      return true;
    } catch (err) {
      console.warn('[AdMob] showBanner failed gracefully:', err);
      this.bannerVisible = false;
      this.emitBannerHeight(0);
      return false;
    }
  }

  public async hideBanner(): Promise<void> {
    if (!this.isNativeAndroid() || !this.bannerVisible) return;
    try {
      await AdMob.hideBanner();
    } catch {
      // ignore if banner was not created
    } finally {
      this.bannerVisible = false;
      this.emitBannerHeight(0);
    }
  }

  public async preloadInterstitial(): Promise<boolean> {
    if (!this.canRequestAds() || this.interstitialLoaded || this.interstitialLoading) {
      return this.interstitialLoaded;
    }
    this.interstitialLoading = true;
    try {
      await AdMob.prepareInterstitial({
        adId: ADMOB_CONFIG.interstitialId,
        isTesting: ADMOB_CONFIG.isTesting,
        npa: !this.personalizedAds,
        immersiveMode: true,
      });
      this.interstitialLoaded = true;
      return true;
    } catch (err) {
      console.warn('[AdMob] prepareInterstitial failed:', err);
      this.interstitialLoaded = false;
      return false;
    } finally {
      this.interstitialLoading = false;
    }
  }

  /**
   * Call ONLY at a natural break (e.g., transitioning from a completed level
   * to the next level). Respects both level frequency and time cooldown.
   */
  public async maybeShowInterstitial(completedSinceLastAd: number): Promise<boolean> {
    if (completedSinceLastAd < ADMOB_CONFIG.minLevelsBetweenInterstitials) {
      return false;
    }
    const elapsed = Date.now() - this.lastInterstitialShownAt;
    if (this.lastInterstitialShownAt > 0 && elapsed < ADMOB_CONFIG.interstitialCooldownMs) {
      return false;
    }
    if (!this.canRequestAds()) {
      return false;
    }

    try {
      if (!this.interstitialLoaded) {
        const loaded = await this.preloadInterstitial();
        if (!loaded) return false;
      }
      await AdMob.showInterstitial();
      this.lastInterstitialShownAt = Date.now();
      this.interstitialLoaded = false;
      return true;
    } catch (err) {
      console.warn('[AdMob] showInterstitial failed:', err);
      this.interstitialLoaded = false;
      return false;
    }
  }

  public async preloadRewarded(): Promise<boolean> {
    if (!this.canRequestAds() || this.rewardedLoaded || this.rewardedLoading) {
      return this.rewardedLoaded;
    }
    this.rewardedLoading = true;
    try {
      await AdMob.prepareRewardVideoAd({
        adId: ADMOB_CONFIG.rewardedId,
        isTesting: ADMOB_CONFIG.isTesting,
        npa: !this.personalizedAds,
        immersiveMode: true,
      });
      this.rewardedLoaded = true;
      return true;
    } catch (err) {
      console.warn('[AdMob] prepareRewardVideoAd failed:', err);
      this.rewardedLoaded = false;
      return false;
    } finally {
      this.rewardedLoading = false;
    }
  }

  /**
   * Plays a real Google AdMob Rewarded Video Ad on native Android.
   * Grants hints ONLY after `RewardAdPluginEvents.Rewarded` fires with a valid reward.
   */
  public async showRewardedForHints(): Promise<RewardedAdOutcome> {
    if (!this.isNativeAndroid()) {
      return { status: 'unavailable' };
    }
    if (!navigator.onLine) {
      return { status: 'offline' };
    }
    if (!this.initialized) {
      const ok = await this.initialize(this.personalizedAds);
      if (!ok) {
        return { status: 'error', message: 'Ad service could not initialize.' };
      }
    }
    if (!this.canRequestAds()) {
      return { status: 'no_consent' };
    }

    if (!this.rewardedLoaded) {
      const ready = await this.preloadRewarded();
      if (!ready) {
        return { status: 'error', message: 'Rewarded ad failed to load. Please try again later.' };
      }
    }

    return new Promise<RewardedAdOutcome>(async (resolve) => {
      let earnedReward: AdMobRewardItem | null = null;
      let settled = false;
      const tempHandles: PluginListenerHandle[] = [];

      const finish = (outcome: RewardedAdOutcome) => {
        if (settled) return;
        settled = true;
        tempHandles.forEach((h) => h.remove().catch(() => {}));
        this.rewardedLoaded = false;
        resolve(outcome);
      };

      try {
        const rewardHandle = await AdMob.addListener(
          RewardAdPluginEvents.Rewarded,
          (item: AdMobRewardItem) => {
            earnedReward = item;
          }
        );
        const dismissedHandle = await AdMob.addListener(
          RewardAdPluginEvents.Dismissed,
          () => {
            if (earnedReward) {
              finish({
                status: 'rewarded',
                amount: ADMOB_CONFIG.rewardHintAmount,
              });
            } else {
              finish({ status: 'dismissed' });
            }
          }
        );
        const failShowHandle = await AdMob.addListener(
          RewardAdPluginEvents.FailedToShow,
          (error: AdMobError) => {
            finish({
              status: 'error',
              message: error?.message || 'Unable to show rewarded ad.',
            });
          }
        );
        tempHandles.push(rewardHandle, dismissedHandle, failShowHandle);

        const sdkReward = await AdMob.showRewardVideoAd();
        // If SDK resolves directly after completion without firing Dismissed first
        if (sdkReward && typeof sdkReward.amount === 'number' && sdkReward.amount > 0) {
          earnedReward = sdkReward;
        }
      } catch (err) {
        finish({
          status: 'error',
          message: err instanceof Error ? err.message : 'Rewarded ad unavailable.',
        });
      }
    });
  }

  public async dispose(): Promise<void> {
    await this.hideBanner();
    await Promise.all(this.listenerHandles.map((h) => h.remove().catch(() => {})));
    this.listenerHandles = [];
  }
}

export const adMobService = new AdMobService();
