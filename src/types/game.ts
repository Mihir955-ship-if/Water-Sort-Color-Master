export const TUBE_CAPACITY = 4;
export const TOTAL_LEVELS = 500;

export type LiquidColor =
  | 'cyan'
  | 'violet'
  | 'coral'
  | 'emerald'
  | 'amber'
  | 'magenta'
  | 'sapphire'
  | 'lime'
  | 'orange'
  | 'teal'
  | 'rose'
  | 'indigo';

export type Tube = LiquidColor[];

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export type Language = 'en' | 'bn';

export type Screen =
  | 'HOME'
  | 'PLAYING'
  | 'LEVELS'
  | 'DAILY'
  | 'LEADERBOARD'
  | 'STATS'
  | 'SETTINGS';

export type LegalTab = 'privacy' | 'terms' | 'about';

export interface LevelDef {
  id: number;
  difficulty: Difficulty;
  colorCount: number;
  emptyCount: number;
  parMoves: number;
  initialTubes: Tube[];
  isDaily?: boolean;
  dailyDate?: string;
}

export interface MoveRecord {
  from: number;
  to: number;
  color: LiquidColor;
  amount: number;
}

export interface LevelProgress {
  completed: boolean;
  stars: number; // 1..3
  bestMoves: number;
  bestTimeSec: number;
}

export interface GameSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  vibrationEnabled: boolean;
  colorblindSymbols: boolean;
  language: Language;
  adConsentGiven: boolean | null;
}

export interface GameSaveData {
  version: number;
  currentLevel: number;
  maxUnlockedLevel: number;
  hintsRemaining: number;
  completedLevels: Record<number, LevelProgress>;
  dailyCompletedDates: Record<string, { moves: number; stars: number; timeSec: number }>;
  dailyStreak: number;
  lastDailyDate: string | null;
  totalMovesMade: number;
  totalPoursCompleted: number;
  totalWins: number;
  totalPlayTimeSec: number;
  completedSinceLastAd: number;
  settings: GameSettings;
  playerName: string;
  updatedAtMs: number;
}

export interface HintResult {
  from: number;
  to: number;
  color: LiquidColor;
  amount: number;
  reason: 'complete' | 'merge' | 'empty' | 'solver';
}

export interface PourAnimationState {
  from: number;
  to: number;
  color: LiquidColor;
  amount: number;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  totalStars: number;
  levelsCompleted: number;
  dailyStreak: number;
  bestScore: number;
  updatedAtMs: number;
}
