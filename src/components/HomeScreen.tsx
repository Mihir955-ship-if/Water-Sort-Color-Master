import React from 'react';
import {
  BarChart3,
  Calendar,
  ChevronRight,
  Cloud,
  Grid2x2,
  Play,
  Settings,
  Star,
  Trophy,
  User as UserIcon,
  WifiOff,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { Translations } from '../constants/i18n';
import type { GameSaveData, Screen } from '../types/game';
import { computeSummaryStats } from '../services/storage';
import { getTodayDateKey } from '../game/puzzleGenerator';

interface HomeScreenProps {
  t: Translations;
  save: GameSaveData;
  user: User | null;
  online: boolean;
  bannerHeightPx: number;
  onNavigate: (screen: Screen) => void;
  onPlayCurrent: () => void;
  onPlayDaily: () => void;
  onSignIn: () => void;
}

const APP_LOGO_SRC = '/src/assets/images/app_logo_icon_1798520505041.jpg';
const HERO_BG_SRC = '/src/assets/images/home_hero_tubes_1798520505287.jpg';
const DAILY_EMBLEM_SRC = '/src/assets/images/daily_challenge_emblem_1798520508360.jpg';

export const HomeScreen: React.FC<HomeScreenProps> = ({
  t,
  save,
  user,
  online,
  bannerHeightPx,
  onNavigate,
  onPlayCurrent,
  onPlayDaily,
  onSignIn,
}) => {
  const stats = computeSummaryStats(save);
  const todayKey = getTodayDateKey();
  const dailyDone = Boolean(save.dailyCompletedDates[todayKey]);

  return (
    <div
      className="min-h-dvh w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 flex flex-col gap-6 pb-safe"
      style={bannerHeightPx > 0 ? { paddingBottom: `${bannerHeightPx + 16}px` } : undefined}
    >
      {/* Top profile bar */}
      <header className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => (user ? onNavigate('SETTINGS') : onSignIn())}
          className="glass-button flex items-center gap-3 px-3 py-2 rounded-2xl min-h-[44px] max-w-[65%]"
        >
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || t.guestPlayer}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/20"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500/30 to-violet-500/30 border border-white/15 flex items-center justify-center shrink-0">
              <UserIcon className="w-4 h-4 text-cyan-200" />
            </div>
          )}
          <div className="text-left min-w-0">
            <div className="text-sm font-semibold text-slate-100 truncate">
              {user?.displayName || t.guestPlayer}
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1 whitespace-nowrap">
              {user && online ? (
                <>
                  <Cloud className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>{t.cloudSynced}</span>
                </>
              ) : !online ? (
                <>
                  <WifiOff className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>{t.offlineMode}</span>
                </>
              ) : (
                <span>{t.signInGoogle}</span>
              )}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right tabular-nums hidden sm:block">
            <div className="text-xs text-slate-400">{t.totalStars}</div>
            <div className="text-sm font-bold text-amber-300 flex items-center justify-end gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              {stats.totalStars}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('SETTINGS')}
            aria-label={t.settings}
            className="glass-button w-11 h-11 rounded-2xl flex items-center justify-center text-slate-200"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main 2-column responsive layout: single stack on mobile portrait, balanced hero + grid on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1">
        {/* Hero Card */}
        <section className="lg:col-span-7 relative rounded-3xl overflow-hidden glass-panel min-h-[340px] sm:min-h-[390px] flex flex-col justify-between p-6 sm:p-8">
          <img
            src={HERO_BG_SRC}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/65 to-[#060d1f]/40 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-white/20 shadow-lg shrink-0 bg-[#0b1730]">
              <img
                src={APP_LOGO_SRC}
                alt={t.appName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance leading-tight">
                {t.appName}
              </h1>
              <p className="text-sm sm:text-base text-cyan-200/90 mt-1">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-300 tabular-nums">
              <span>
                {t.level} {save.currentLevel} / 500
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                <Star className="w-3.5 h-3.5 fill-amber-300" />
                {stats.totalStars} {t.stars}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>
                {stats.levelsCompleted} {t.completed}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onPlayCurrent}
                className="primary-cta flex-1 flex items-center justify-center gap-2.5 h-14 px-6 rounded-2xl text-base font-bold text-white whitespace-nowrap cursor-pointer"
              >
                <Play className="w-5 h-5 fill-white" />
                {save.totalWins > 0 ? `${t.continueLevel} ${save.currentLevel}` : t.play}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('LEVELS')}
                className="glass-button flex items-center justify-center gap-2 h-14 px-6 rounded-2xl text-sm font-semibold text-slate-100 whitespace-nowrap cursor-pointer"
              >
                <Grid2x2 className="w-4 h-4 text-cyan-300" />
                {t.levels}
              </button>
            </div>
          </div>
        </section>

        {/* Right / Secondary action stack */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Daily Challenge featured card */}
          <button
            type="button"
            onClick={onPlayDaily}
            className="glass-panel group rounded-3xl p-5 flex items-center gap-4 text-left hover:border-cyan-400/40 transition-colors cursor-pointer min-h-[104px]"
          >
            <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-white/15 bg-[#0c162d]">
              <img
                src={DAILY_EMBLEM_SRC}
                alt={t.dailyChallenge}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-lg font-bold text-white truncate">
                {t.dailyChallenge}
              </div>
              <div className="text-xs text-slate-300 mt-0.5 flex items-center gap-2 tabular-nums">
                <span>
                  {save.dailyStreak} {t.days} {t.streak}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className={dailyDone ? 'text-emerald-300' : 'text-cyan-300'}>
                  {dailyDone ? t.playedToday : t.playDaily}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-cyan-300 transition-colors shrink-0" />
          </button>

          {/* Compact 2x2 navigation grid */}
          <div className="grid grid-cols-2 gap-4 flex-1">
            <button
              type="button"
              onClick={() => onNavigate('LEVELS')}
              className="glass-panel rounded-3xl p-5 flex flex-col justify-between text-left hover:border-violet-400/40 transition-colors cursor-pointer min-h-[112px]"
            >
              <Grid2x2 className="w-6 h-6 text-cyan-300" />
              <div>
                <div className="font-display font-semibold text-white">{t.levels}</div>
                <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                  {save.maxUnlockedLevel} / 500 {t.unlocked}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('LEADERBOARD')}
              className="glass-panel rounded-3xl p-5 flex flex-col justify-between text-left hover:border-amber-400/40 transition-colors cursor-pointer min-h-[112px]"
            >
              <Trophy className="w-6 h-6 text-amber-300" />
              <div>
                <div className="font-display font-semibold text-white">{t.leaderboard}</div>
                <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                  {stats.bestScore} {t.score}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('STATS')}
              className="glass-panel rounded-3xl p-5 flex flex-col justify-between text-left hover:border-emerald-400/40 transition-colors cursor-pointer min-h-[112px]"
            >
              <BarChart3 className="w-6 h-6 text-emerald-300" />
              <div>
                <div className="font-display font-semibold text-white">{t.statistics}</div>
                <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                  {save.totalWins} {t.totalWins}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('DAILY')}
              className="glass-panel rounded-3xl p-5 flex flex-col justify-between text-left hover:border-violet-400/40 transition-colors cursor-pointer min-h-[112px]"
            >
              <Calendar className="w-6 h-6 text-violet-300" />
              <div>
                <div className="font-display font-semibold text-white">{t.streak}</div>
                <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                  {save.dailyStreak} {t.days}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
