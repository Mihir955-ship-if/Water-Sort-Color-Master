import React, { useEffect, useState } from 'react';
import { ArrowLeft, Cloud, RefreshCw, Star, Trophy, WifiOff } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { Translations } from '../constants/i18n';
import type { GameSaveData, LeaderboardEntry } from '../types/game';
import { fetchGlobalLeaderboard, syncProgressToCloud } from '../services/firebase';
import { computeSummaryStats } from '../services/storage';

interface LeaderboardScreenProps {
  t: Translations;
  save: GameSaveData;
  user: User | null;
  online: boolean;
  onSignIn: () => void;
  onBack: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  t,
  save,
  user,
  online,
  onSignIn,
  onBack,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const myStats = computeSummaryStats(save);

  const loadEntries = async () => {
    if (!online) {
      setErrorMsg(t.offlineMode);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchGlobalLeaderboard();
      setEntries(data);
    } catch {
      setErrorMsg(t.offlineMode);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, [online]);

  const handleSync = async () => {
    if (!user || !online) return;
    setSyncing(true);
    try {
      await syncProgressToCloud(save);
      await loadEntries();
    } catch {
      setErrorMsg('Sync unavailable right now.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-dvh w-full max-w-3xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5 pb-safe">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={t.home}
            className="glass-button w-11 h-11 rounded-2xl flex items-center justify-center text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">{t.leaderboard}</h1>
            <p className="text-xs text-slate-400">
              {online ? t.cloudSynced : t.offlineMode}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadEntries}
          aria-label="Refresh"
          className="glass-button w-11 h-11 rounded-2xl flex items-center justify-center text-slate-200 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {/* Player's own standing & sync CTA */}
      <section className="glass-panel rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400">{user?.displayName || t.guestPlayer}</div>
          <div className="text-lg font-bold text-white tabular-nums mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{myStats.bestScore} {t.score}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-amber-300 inline-flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-300" />
              {myStats.totalStars}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-cyan-300">{myStats.levelsCompleted} {t.levels}</span>
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={handleSync}
            disabled={!online || syncing}
            className="primary-cta h-11 px-5 rounded-2xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <Cloud className="w-4 h-4" />
            {syncing ? '...' : t.syncNow}
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            disabled={!online}
            className="primary-cta h-11 px-5 rounded-2xl text-sm font-semibold text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            {t.signInGoogle}
          </button>
        )}
      </section>

      {!user && (
        <p className="text-xs text-slate-400 px-1">{t.leaderboardSignInHint}</p>
      )}

      {/* Global Ranking List */}
      <section className="glass-panel rounded-3xl overflow-hidden">
        {!online ? (
          <div className="p-8 text-center space-y-2 text-slate-300">
            <WifiOff className="w-7 h-7 mx-auto text-amber-400" />
            <div className="font-semibold">{t.offlineMode}</div>
            <p className="text-xs text-slate-400">Your local progress and score stay safe offline.</p>
          </div>
        ) : loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading...</div>
        ) : errorMsg ? (
          <div className="p-8 text-center text-sm text-slate-400">{errorMsg}</div>
        ) : entries.length === 0 ? (
          <div className="p-8 text-center space-y-2 text-slate-300">
            <Trophy className="w-8 h-8 mx-auto text-amber-300/70" />
            <p className="text-sm">{t.leaderboardEmpty}</p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            <div className="grid grid-cols-12 px-5 py-3 text-xs font-medium text-slate-400">
              <div className="col-span-2">{t.rank}</div>
              <div className="col-span-5">{t.player}</div>
              <div className="col-span-2 text-right">{t.stars}</div>
              <div className="col-span-3 text-right">{t.score}</div>
            </div>
            {entries.map((entry, idx) => {
              const isMe = user?.uid === entry.uid;
              return (
                <div
                  key={entry.uid}
                  className={`grid grid-cols-12 items-center px-5 py-3.5 text-sm tabular-nums ${
                    isMe ? 'bg-cyan-500/12' : ''
                  }`}
                >
                  <div className="col-span-2 font-bold text-slate-200">
                    {idx + 1 <= 3 ? (
                      <span
                        className={
                          idx === 0
                            ? 'text-amber-300'
                            : idx === 1
                              ? 'text-slate-200'
                              : 'text-orange-300'
                        }
                      >
                        #{idx + 1}
                      </span>
                    ) : (
                      `#${idx + 1}`
                    )}
                  </div>
                  <div className="col-span-5 min-w-0">
                    <div className="font-semibold text-white truncate">
                      {entry.displayName}
                      {isMe ? ' (You)' : ''}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {entry.levelsCompleted} {t.levels} · {entry.dailyStreak}d
                    </div>
                  </div>
                  <div className="col-span-2 text-right text-amber-300 font-semibold">
                    {entry.totalStars}
                  </div>
                  <div className="col-span-3 text-right text-cyan-300 font-bold">
                    {entry.bestScore}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
