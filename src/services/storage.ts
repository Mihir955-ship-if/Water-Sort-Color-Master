import type { GameSaveData } from '../types/game';
import { calculateLevelScore } from '../game/engine';
import { getLevel } from '../game/puzzleGenerator';

const STORAGE_KEY = 'water_sort_color_master_save_v1';

export function createDefaultSave(): GameSaveData {
  return {
    version: 1,
    currentLevel: 1,
    maxUnlockedLevel: 1,
    hintsRemaining: 5,
    completedLevels: {},
    dailyCompletedDates: {},
    dailyStreak: 0,
    lastDailyDate: null,
    totalMovesMade: 0,
    totalPoursCompleted: 0,
    totalWins: 0,
    totalPlayTimeSec: 0,
    completedSinceLastAd: 0,
    settings: {
      musicEnabled: false,
      sfxEnabled: true,
      vibrationEnabled: true,
      colorblindSymbols: false,
      language: 'en',
      adConsentGiven: null,
    },
    playerName: 'Player',
    updatedAtMs: Date.now(),
  };
}

export function loadSave(): GameSaveData {
  const fallback = createDefaultSave();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GameSaveData>;
    return {
      ...fallback,
      ...parsed,
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
      },
      completedLevels: parsed.completedLevels ?? {},
      dailyCompletedDates: parsed.dailyCompletedDates ?? {},
    };
  } catch {
    return fallback;
  }
}

export function persistSave(data: GameSaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Handle full storage gracefully
  }
}

export function clearSave(): GameSaveData {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return createDefaultSave();
}

export function computeSummaryStats(save: GameSaveData): {
  totalStars: number;
  levelsCompleted: number;
  bestScore: number;
  avgMoves: number;
} {
  let totalStars = 0;
  let levelsCompleted = 0;
  let totalBestMoves = 0;
  let scoreSum = 0;

  for (const [idStr, prog] of Object.entries(save.completedLevels)) {
    if (!prog?.completed) continue;
    const id = Number(idStr);
    const stars = Math.max(1, Math.min(3, prog.stars));
    totalStars += stars;
    levelsCompleted += 1;
    totalBestMoves += prog.bestMoves;
    const par = Number.isFinite(id) && id >= 1 && id <= 500 ? getLevel(id).parMoves : 20;
    scoreSum += calculateLevelScore(stars, prog.bestMoves, par, prog.bestTimeSec || 60);
  }

  const dailyScore = Object.values(save.dailyCompletedDates).reduce((acc, d) => acc + d.stars * 250, 0);
  const bestScore = Math.min(600000, scoreSum + dailyScore + save.dailyStreak * 50);

  return {
    totalStars: Math.min(1500, totalStars),
    levelsCompleted: Math.min(500, levelsCompleted),
    bestScore,
    avgMoves: levelsCompleted > 0 ? Math.round((totalBestMoves / levelsCompleted) * 10) / 10 : 0,
  };
}
