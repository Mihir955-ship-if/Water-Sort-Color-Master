import React from 'react';
import { LIQUID_COLORS } from '../constants/colors';
import type { LiquidColor } from '../types/game';

interface PourStreamProps {
  color: LiquidColor;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

/**
 * Renders a smooth animated curved SVG liquid stream connecting the tilted
 * source tube mouth to the receiving tube center during a pour move.
 */
export const PourStream: React.FC<PourStreamProps> = ({ color, fromX, fromY, toX, toY }) => {
  const visual = LIQUID_COLORS[color];
  const midX = (fromX + toX) / 2;
  const controlY = Math.min(fromY, toY) - 24;
  const pathD = `M ${fromX} ${fromY} Q ${midX} ${controlY} ${toX} ${toY}`;

  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none z-40"
      aria-hidden="true"
    >
      <path
        d={pathD}
        fill="none"
        stroke={visual.top}
        strokeWidth={11}
        strokeLinecap="round"
        strokeDasharray="160"
        className="animate-pour-stream opacity-40 blur-[2px]"
      />
      <path
        d={pathD}
        fill="none"
        stroke={visual.mid}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray="160"
        className="animate-pour-stream"
      />
    </svg>
  );
};
