import React, { useMemo, useState } from 'react';
import { ArrowLeft, Lock, Star } from 'lucide-react';
import type { Translations } from '../constants/i18n';
import { TOTAL_LEVELS, type Difficulty, type GameSaveData } from '../types/game';
import { getLevelDifficulty } from '../game/puzzleGenerator';

interface LevelsScreenProps {
  t: Translations;
  save: GameSaveData;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

const FILTER_TABS: Array<'All' | Difficulty> = ['All', 'Easy', 'Medium', 'Hard', 'Expert'];

export const LevelsScreen: React.FC<LevelsScreenProps> = ({
  t,
  save,
  onSelectLevel,
  onBack,
}) => {
  const [filter, setFilter] = useState<'All' | Difficulty>('All');
  const [jumpInput, setJumpInput] = useState('');

  const filteredLevels = useMemo(() => {
    const list: number[] = [];
    for (let i = 1; i <= TOTAL_LEVELS; i++) {
      if (filter === 'All' || getLevelDifficulty(i) === filter) {
        list.push(i);
      }
    }
    return list;
  }, [filter]);

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(jumpInput);
    if (Number.isInteger(num) && num >= 1 && num <= save.maxUnlockedLevel) {
      onSelectLevel(num);
    }
  };

  return (
    <div className="min-h-dvh w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5 pb-safe">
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
            <h1 className="font-display text-2xl font-bold text-white">{t.levels}</h1>
            <p className="text-xs text-slate-400 tabular-nums">
              {save.maxUnlockedLevel} / {TOTAL_LEVELS} {t.unlocked}
            </p>
          </div>
        </div>

        <form onSubmit={handleJump} className="hidden sm:flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={save.maxUnlockedLevel}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            placeholder={t.jumpToLevel}
            className="w-28 h-10 px-3 rounded-xl bg-white/5 border border-white/15 text-sm text-white placeholder:text-slate-500 tabular-nums focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            className="glass-button h-10 px-3.5 rounded-xl text-xs font-semibold text-cyan-200 cursor-pointer whitespace-nowrap"
          >
            {t.go}
          </button>
        </form>
      </header>

      {/* Segmented difficulty filter */}
      <div className="flex items-center gap-1.5 p-1 glass-panel rounded-2xl overflow-x-auto scrollbar-thin">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab;
          const label = tab === 'All' ? t.all : t.difficultyLabel[tab];
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`flex-1 min-w-[68px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-cyan-500/85 to-violet-600/85 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Responsive level grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5 sm:gap-3">
        {filteredLevels.map((id) => {
          const unlocked = id <= save.maxUnlockedLevel;
          const progress = save.completedLevels[id];
          const isCurrent = id === save.currentLevel;

          return (
            <button
              key={id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectLevel(id)}
              className={`relative rounded-2xl p-2 min-h-[68px] flex flex-col items-center justify-center gap-1 tabular-nums transition-transform cursor-pointer ${
                !unlocked
                  ? 'bg-slate-900/45 border border-white/5 text-slate-500 cursor-not-allowed'
                  : isCurrent
                    ? 'primary-cta text-white'
                    : progress?.completed
                      ? 'glass-panel border-emerald-400/35 text-white hover:border-emerald-300'
                      : 'glass-panel text-slate-100 hover:border-cyan-400/50'
              }`}
            >
              {unlocked ? (
                <>
                  <span className="text-sm sm:text-base font-bold leading-none">{id}</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-2.5 h-2.5 ${
                          progress && s <= progress.stars
                            ? 'fill-amber-300 text-amber-300'
                            : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 opacity-60" />
                  <span className="text-[11px]">{id}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
