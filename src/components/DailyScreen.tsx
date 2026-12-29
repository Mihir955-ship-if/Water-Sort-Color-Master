import React from 'react';
import { ArrowLeft, Check, Flame, Play, Star } from 'lucide-react';
import type { Translations } from '../constants/i18n';
import type { GameSaveData } from '../types/game';
import { getDailyLevel, getTodayDateKey } from '../game/puzzleGenerator';

interface DailyScreenProps {
  t: Translations;
  save: GameSaveData;
  onPlayDaily: () => void;
  onBack: () => void;
}

const DAILY_EMBLEM_SRC = '/src/assets/images/daily_challenge_emblem_1798520508360.jpg';

export const DailyScreen: React.FC<DailyScreenProps> = ({
  t,
  save,
  onPlayDaily,
  onBack,
}) => {
  const todayKey = getTodayDateKey();
  const todayLevel = getDailyLevel(todayKey);
  const todayRecord = save.dailyCompletedDates[todayKey];

  // Build 7-day strip ending today
  const weekDays = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const key = getTodayDateKey(d);
    const label = d.toLocaleDateString(save.settings.language === 'bn' ? 'bn-BD' : 'en-US', {
      weekday: 'short',
    });
    return {
      key,
      dayNum: d.getDate(),
      label,
      isToday: key === todayKey,
      done: Boolean(save.dailyCompletedDates[key]),
    };
  });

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
          <h1 className="font-display text-2xl font-bold text-white">{t.dailyChallenge}</h1>
          <p className="text-xs text-slate-400 tabular-nums">{todayKey}</p>
        </div>
      </header>

      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center gap-5">
        <div className="w-28 h-28 rounded-3xl overflow-hidden border border-white/15 bg-[#0c162d] shadow-xl">
          <img
            src={DAILY_EMBLEM_SRC}
            alt={t.dailyChallenge}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            {todayRecord ? t.playedToday : t.playDaily}
          </h2>
          <p className="text-sm text-slate-300 max-w-md mt-1.5 leading-relaxed">
            {t.dailyRules}
          </p>
        </div>

        <div className="flex items-center gap-5 text-sm tabular-nums text-slate-200">
          <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
            <Flame className="w-4 h-4" />
            {save.dailyStreak} {t.days}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>
            {t.difficultyLabel[todayLevel.difficulty]} ({todayLevel.colorCount} colors)
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>
            {t.par} {todayLevel.parMoves}
          </span>
        </div>

        {todayRecord && (
          <div className="flex items-center gap-2 text-emerald-300 text-sm font-medium tabular-nums">
            <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
            <span>
              {todayRecord.stars}/3 {t.stars} · {todayRecord.moves} {t.moves}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onPlayDaily}
          className="primary-cta w-full sm:w-auto min-w-[240px] h-14 px-8 rounded-2xl text-base font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-white" />
          {todayRecord ? t.replay : t.playDaily}
        </button>
      </section>

      {/* 7-day completion strip */}
      <section className="grid grid-cols-7 gap-2">
        {weekDays.map((day) => (
          <div
            key={day.key}
            className={`rounded-2xl py-3 px-1 flex flex-col items-center gap-1.5 tabular-nums border ${
              day.done
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                : day.isToday
                  ? 'glass-panel border-cyan-400/50 text-white'
                  : 'bg-white/[0.03] border-white/10 text-slate-400'
            }`}
          >
            <span className="text-[10px] font-medium truncate max-w-full">{day.label}</span>
            <span className="text-sm font-bold">{day.dayNum}</span>
            <div className="h-4 flex items-center justify-center">
              {day.done && <Check className="w-4 h-4 text-emerald-300" />}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
