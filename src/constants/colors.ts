import type { LiquidColor } from '../types/game';

export interface ColorVisual {
  id: LiquidColor;
  name: string;
  top: string;
  mid: string;
  bottom: string;
  glow: string;
  symbol: string;
  textColor: string;
}

export const LIQUID_COLORS: Record<LiquidColor, ColorVisual> = {
  cyan: {
    id: 'cyan',
    name: 'Cyan',
    top: '#67e8f9',
    mid: '#06b6d4',
    bottom: '#0e7490',
    glow: 'rgba(34, 211, 238, 0.5)',
    symbol: '●',
    textColor: '#083344',
  },
  violet: {
    id: 'violet',
    name: 'Violet',
    top: '#c4b5fd',
    mid: '#8b5cf6',
    bottom: '#5b21b6',
    glow: 'rgba(139, 92, 246, 0.5)',
    symbol: '◆',
    textColor: '#f5f3ff',
  },
  coral: {
    id: 'coral',
    name: 'Coral',
    top: '#fda4af',
    mid: '#f43f5e',
    bottom: '#be123c',
    glow: 'rgba(244, 63, 94, 0.5)',
    symbol: '▲',
    textColor: '#fff1f2',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald',
    top: '#6ee7b7',
    mid: '#10b981',
    bottom: '#047857',
    glow: 'rgba(16, 185, 129, 0.5)',
    symbol: '■',
    textColor: '#022c22',
  },
  amber: {
    id: 'amber',
    name: 'Amber',
    top: '#fde68a',
    mid: '#f59e0b',
    bottom: '#b45309',
    glow: 'rgba(245, 158, 11, 0.5)',
    symbol: '★',
    textColor: '#451a03',
  },
  magenta: {
    id: 'magenta',
    name: 'Magenta',
    top: '#f0abfc',
    mid: '#d946ef',
    bottom: '#a21caf',
    glow: 'rgba(217, 70, 239, 0.5)',
    symbol: '✚',
    textColor: '#fdf4ff',
  },
  sapphire: {
    id: 'sapphire',
    name: 'Sapphire',
    top: '#93c5fd',
    mid: '#3b82f6',
    bottom: '#1d4ed8',
    glow: 'rgba(59, 130, 246, 0.5)',
    symbol: '▼',
    textColor: '#eff6ff',
  },
  lime: {
    id: 'lime',
    name: 'Lime',
    top: '#bef264',
    mid: '#84cc16',
    bottom: '#4d7c0f',
    glow: 'rgba(132, 204, 22, 0.5)',
    symbol: '✦',
    textColor: '#1a2e05',
  },
  orange: {
    id: 'orange',
    name: 'Orange',
    top: '#fdba74',
    mid: '#f97316',
    bottom: '#c2410c',
    glow: 'rgba(249, 115, 22, 0.5)',
    symbol: '⬟',
    textColor: '#431407',
  },
  teal: {
    id: 'teal',
    name: 'Teal',
    top: '#5eead4',
    mid: '#14b8a6',
    bottom: '#0f766e',
    glow: 'rgba(20, 184, 166, 0.5)',
    symbol: '◉',
    textColor: '#042f2e',
  },
  rose: {
    id: 'rose',
    name: 'Blush',
    top: '#fbcfe8',
    mid: '#ec4899',
    bottom: '#9d174d',
    glow: 'rgba(236, 72, 153, 0.5)',
    symbol: '♥',
    textColor: '#500724',
  },
  indigo: {
    id: 'indigo',
    name: 'Indigo',
    top: '#a5b4fc',
    mid: '#6366f1',
    bottom: '#3730a3',
    glow: 'rgba(99, 102, 241, 0.5)',
    symbol: '⬢',
    textColor: '#eef2ff',
  },
};

export const COLOR_ORDER: LiquidColor[] = [
  'cyan',
  'violet',
  'coral',
  'emerald',
  'amber',
  'magenta',
  'sapphire',
  'lime',
  'orange',
  'teal',
  'rose',
  'indigo',
];
