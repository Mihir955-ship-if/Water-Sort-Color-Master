import React from 'react';
import { X } from 'lucide-react';
import type { Translations } from '../constants/i18n';
import type { LegalTab } from '../types/game';

interface LegalModalProps {
  t: Translations;
  tab: LegalTab;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ t, tab, onClose }) => {
  const titleMap: Record<LegalTab, string> = {
    privacy: t.privacyPolicy,
    terms: t.terms,
    about: t.aboutUs,
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel rounded-3xl max-w-lg w-full max-h-[82dvh] flex flex-col overflow-hidden animate-pop-in">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-white">{titleMap[tab]}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="w-10 h-10 rounded-xl glass-button flex items-center justify-center text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto scrollbar-thin text-sm text-slate-300 leading-relaxed space-y-4">
          {tab === 'privacy' && (
            <>
              <p>
                <strong>Water Sort – Color Master</strong> stores your level progress, stars, daily streaks, and sound preferences locally on your device so core gameplay works completely offline.
              </p>
              <p>
                If you optionally sign in with Google, your display name, progress summary, and leaderboard score are stored securely in Firebase Firestore. Your email address is kept private and is never shown on the public leaderboard.
              </p>
              <p>
                When packaged for Android with Google AdMob, ad personalization follows your consent choice in Settings. Core gameplay never requires watching ads.
              </p>
            </>
          )}

          {tab === 'terms' && (
            <>
              <p>
                Water Sort – Color Master is provided for personal entertainment. Puzzle scores submitted to the global leaderboard must reflect legitimate gameplay and are checked against anti-tamper bounds.
              </p>
              <p>
                Advertising rewards (extra hints on Android) are granted only after a verified ad completion callback from the Google AdMob SDK.
              </p>
            </>
          )}

          {tab === 'about' && (
            <>
              <p>
                <strong>Water Sort – Color Master</strong> — <em>{t.tagline}</em>
              </p>
              <p>
                Package ID: <code className="text-cyan-300">com.water.sort.colormaster</code>
              </p>
              <p>
                Includes 500 deterministically validated levels across Easy, Medium, Hard, and Expert tiers, daily puzzle streaks, bilingual English and Bengali UI, synthesized Web Audio sound effects, and colorblind-accessible liquid symbols.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
