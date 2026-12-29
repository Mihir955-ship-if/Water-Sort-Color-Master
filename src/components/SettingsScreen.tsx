import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Eye,
  Globe,
  LogOut,
  Music,
  Shield,
  Trash2,
  Vibrate,
  Volume2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { Translations } from '../constants/i18n';
import type { GameSettings, Language, LegalTab } from '../types/game';

interface SettingsScreenProps {
  t: Translations;
  settings: GameSettings;
  user: User | null;
  online: boolean;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onOpenLegal: (tab: LegalTab) => void;
  onOpenPrivacyOptions?: () => void;
  showPrivacyOptions?: boolean;
  onResetProgress: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  t,
  settings,
  user,
  online,
  onUpdateSettings,
  onOpenLegal,
  onOpenPrivacyOptions,
  showPrivacyOptions = false,
  onResetProgress,
  onSignIn,
  onSignOut,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const ToggleRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    enabled: boolean;
    onToggle: () => void;
  }> = ({ icon, label, enabled, onToggle }) => (
    <button
      type="button"
      onClick={onToggle}
      className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-3 text-slate-100 text-sm font-medium">
        {icon}
        <span>{label}</span>
      </div>
      <div
        className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
          enabled ? 'bg-cyan-500 justify-end' : 'bg-slate-700 justify-start'
        }`}
        aria-hidden="true"
      >
        <div className="w-5 h-5 rounded-full bg-white shadow" />
      </div>
    </button>
  );

  const setLang = (language: Language) => {
    onUpdateSettings({ language });
  };

  return (
    <div className="min-h-dvh w-full max-w-3xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5 pb-safe">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={t.home}
          className="glass-button w-11 h-11 rounded-2xl flex items-center justify-center text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-2xl font-bold text-white">{t.settings}</h1>
      </header>

      {/* Account section */}
      <section className="glass-panel rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white truncate">
            {user?.displayName || t.guestPlayer}
          </div>
          <div className="text-xs text-slate-400 truncate mt-0.5">
            {user?.email || (online ? t.leaderboardSignInHint : t.offlineMode)}
          </div>
        </div>
        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            className="glass-button h-11 px-4 rounded-2xl text-sm font-medium text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            {t.signOut}
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            disabled={!online}
            className="primary-cta h-11 px-5 rounded-2xl text-sm font-semibold text-white cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            {t.signInGoogle}
          </button>
        )}
      </section>

      {/* Audio & Accessibility Toggles */}
      <section className="glass-panel rounded-3xl overflow-hidden divide-y divide-white/10">
        <ToggleRow
          icon={<Music className="w-5 h-5 text-violet-300" />}
          label={t.music}
          enabled={settings.musicEnabled}
          onToggle={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
        />
        <ToggleRow
          icon={<Volume2 className="w-5 h-5 text-cyan-300" />}
          label={t.sfx}
          enabled={settings.sfxEnabled}
          onToggle={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
        />
        <ToggleRow
          icon={<Vibrate className="w-5 h-5 text-emerald-300" />}
          label={t.vibration}
          enabled={settings.vibrationEnabled}
          onToggle={() => onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
        />
        <ToggleRow
          icon={<Eye className="w-5 h-5 text-amber-300" />}
          label={t.colorblindSymbols}
          enabled={settings.colorblindSymbols}
          onToggle={() => onUpdateSettings({ colorblindSymbols: !settings.colorblindSymbols })}
        />

        {/* Language Picker */}
        <div className="px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-slate-100 text-sm font-medium">
            <Globe className="w-5 h-5 text-sky-300" />
            <span>{t.language}</span>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/60 border border-white/10">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                settings.language === 'en' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                settings.language === 'bn' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </section>

      {/* Ad Consent, Legal, Android Setup */}
      <section className="glass-panel rounded-3xl overflow-hidden divide-y divide-white/10">
        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-slate-100 font-medium">
            <Shield className="w-5 h-5 text-cyan-300 shrink-0" />
            <div>
              <div>{t.adConsentTitle}</div>
              <div className="text-xs text-slate-400 font-normal">
                {settings.adConsentGiven === true
                  ? t.acceptAds
                  : settings.adConsentGiven === false
                    ? t.limitAds
                    : 'Not selected'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ adConsentGiven: false })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border ${
                settings.adConsentGiven === false
                  ? 'bg-slate-700 border-slate-500 text-white'
                  : 'border-white/15 text-slate-300'
              }`}
            >
              {t.limitAds}
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ adConsentGiven: true })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border ${
                settings.adConsentGiven === true
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                  : 'border-white/15 text-slate-300'
              }`}
            >
              {t.acceptAds}
            </button>
          </div>
        </div>
        {showPrivacyOptions && onOpenPrivacyOptions && (
          <button
            type="button"
            onClick={onOpenPrivacyOptions}
            className="w-full px-5 py-3.5 flex items-center justify-between text-sm font-medium text-cyan-200 hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <span>{t.managePrivacyOptions}</span>
            <ChevronRight className="w-4 h-4 text-cyan-300" />
          </button>
        )}

        {(
          [
            { key: 'privacy', label: t.privacyPolicy, icon: <Shield className="w-5 h-5 text-slate-400" /> },
            { key: 'terms', label: t.terms, icon: <Shield className="w-5 h-5 text-slate-400" /> },
            { key: 'about', label: t.aboutUs, icon: <Globe className="w-5 h-5 text-slate-400" /> },
          ] as Array<{ key: LegalTab; label: string; icon: React.ReactNode }>
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onOpenLegal(item.key)}
            className="w-full px-5 py-4 flex items-center justify-between text-sm font-medium text-slate-100 hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              {item.icon}
              {item.label}
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        ))}
      </section>

      {/* Reset Progress */}
      <button
        type="button"
        onClick={() => setConfirmReset(true)}
        className="glass-panel rounded-2xl px-5 py-4 flex items-center justify-center gap-2 text-sm font-semibold text-rose-300 border-rose-500/25 hover:bg-rose-500/10 transition-colors cursor-pointer"
      >
        <Trash2 className="w-4 h-4" />
        {t.resetProgress}
      </button>

      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl max-w-sm w-full p-6 space-y-4 animate-pop-in">
            <h2 className="font-display text-xl font-bold text-white">{t.resetConfirmTitle}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{t.resetConfirmBody}</p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="glass-button h-11 rounded-2xl text-sm font-semibold text-slate-100 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetProgress();
                }}
                className="h-11 rounded-2xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white cursor-pointer"
              >
                {t.confirmReset}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
