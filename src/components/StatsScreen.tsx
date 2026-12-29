import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Translations } from '../constants/i18n';
import type { Difficulty, GameSaveData } from '../types/game';
import { computeSummaryStats } from '../services/storage';
import { getLevelDifficulty } from '../game/puzzleGenerator';

interface StatsScreenProps {
  t: Translations;
  save: GameSaveData;
  onBack: () => void;
}

const BANDS: Array<{ diff: Difficulty; total: number; barColor: string }> = [
  { diff: 'Easy', total: 100, barColor: 'from-emerald-400 to-cyan-400' },
  { diff: 'Medium', total: 150, barColor: 'from-cyan-400 to-blue-500' },
  { diff: 'Hard', total: 150, barColor: 'from-violet-400 to-fuchsia-500' },
  { diff: 'Expert', total: 100, barColor: 'from-amber-400 to-rose-500' },
];

export const StatsScreen: React.FC<StatsScreenProps> = ({ t, save, onBack }) => {
  const stats = computeSummaryStats(save);

  const solvedByDiff: Record<Difficulty, number> = {
    Easy: 0,
    Medium: 0,
    Hard: 0,
    Expert: 0,
  };
  for (const [idStr, prog] of Object.entries(save.completedLevels)) {
    if (!prog?.completed) continue;
    solvedByDiff[getLevelDifficulty(Number(idStr))] += 1;
  }

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m`;
  };

  const kpis = [
    { label: t.totalStars, value: `${stats.totalStars} / 1500`, color: 'text-amber-300' },
    { label: t.levelsSolved, value: `${stats.levelsCompleted} / 500`, color: 'text-cyan-300' },
    { label: t.totalWins, value: String(save.totalWins), color: 'text-emerald-300' },
    { label: t.avgMoves, value: String(stats.avgMoves), color: 'text-violet-300' },
    { label: t.streak, value: `${save.dailyStreak} ${t.days}`, color: 'text-orange-300' },
    { label: t.playTime, value: formatDuration(save.totalPlayTimeSec), color: 'text-slate-100' },
  ];

  return (
    <div className="min-h-dvh w-full max-w-3xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-6 pb-safe">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={t.home}
          className="glass-button w-11 h-11 rounded-2xl flex items-center justify-center text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">{t.statistics}</h1>
          <p className="text-xs text-slate-400 tabular-nums">{stats.bestScore} {t.score}</p>
        </div>
      </header>

      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        {kpis.map((item) => (
          <div key={item.label} className="glass-panel rounded-2xl p-4">
            <div className="text-xs text-slate-400">{item.label}</div>
            <div className={`font-display text-xl sm:text-2xl font-bold tabular-nums mt-1 ${item.color}`}>
              {item.value}
            </div>
          </div>
        ))}
      </section>

      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-lg font-bold text-white">{t.levels}</h2>
        <div className="space-y-4">
          {BANDS.map((band) => {
            const done = solvedByDiff[band.diff];
            const pct = Math.min(100, Math.round((done / band.total) * 100));
            return (
              <div key={band.diff} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm tabular-nums">
                  <span className="font-medium text-slate-100">{t.difficultyLabel[band.diff]}</span>
                  <span className="text-slate-400">
                    {done} / {band.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${band.barColor} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
