import React from 'react';
import { Check } from 'lucide-react';
import { LIQUID_COLORS } from '../constants/colors';
import { TUBE_CAPACITY, type Tube } from '../types/game';
import { isTubeSolved } from '../game/engine';

interface TubeViewProps {
  tube: Tube;
  index: number;
  selected: boolean;
  hintRole: 'from' | 'to' | null;
  shaking: boolean;
  pouringOut: boolean;
  pourTiltDir: 1 | -1;
  receiving: boolean;
  colorblindSymbols: boolean;
  compact: boolean;
  onSelect: (index: number) => void;
  innerRef?: (el: HTMLButtonElement | null) => void;
}

export const TubeView: React.FC<TubeViewProps> = ({
  tube,
  index,
  selected,
  hintRole,
  shaking,
  pouringOut,
  pourTiltDir,
  receiving,
  colorblindSymbols,
  compact,
  onSelect,
  innerRef,
}) => {
  const solved = tube.length === TUBE_CAPACITY && isTubeSolved(tube);
  const tubeHeight = compact ? 'h-32' : 'h-36 sm:h-40';
  const tubeWidth = compact ? 'w-12' : 'w-14 sm:w-16';

  const transformStyle: React.CSSProperties | undefined = pouringOut
    ? {
        transform: `translateY(-28px) rotate(${pourTiltDir * 52}deg)`,
        transformOrigin: pourTiltDir > 0 ? '85% 18%' : '15% 18%',
        zIndex: 30,
      }
    : selected
      ? {
          transform: 'translateY(-18px) scale(1.03)',
          zIndex: 20,
        }
      : receiving
        ? {
            transform: 'scale(1.02)',
            zIndex: 15,
          }
        : undefined;

  return (
    <button
      ref={innerRef}
      type="button"
      onClick={() => onSelect(index)}
      aria-label={`Tube ${index + 1}, ${tube.length} of ${TUBE_CAPACITY} units${solved ? ', completed' : ''}`}
      aria-pressed={selected}
      style={transformStyle}
      className={`group relative flex flex-col items-center justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-b-[2rem] rounded-t-lg transition-transform duration-300 ease-out cursor-pointer select-none min-w-[48px] ${
        shaking ? 'animate-tube-shake' : ''
      }`}
    >
      {/* Top hint directional label */}
      {hintRole && (
        <span
          className={`absolute -top-6 text-[11px] font-semibold tracking-wide whitespace-nowrap pointer-events-none ${
            hintRole === 'from' ? 'text-cyan-300' : 'text-violet-300'
          }`}
        >
          {hintRole === 'from' ? 'FROM ↓' : 'TO ↓'}
        </span>
      )}

      {/* Completed cork / checkmark seal */}
      {solved && (
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center w-7 h-5 rounded-t-md rounded-b-sm bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/40 animate-pop-in"
          aria-hidden="true"
        >
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </div>
      )}

      {/* Glass Rim */}
      <div
        className={`relative ${tubeWidth} h-2.5 rounded-full border border-white/40 bg-gradient-to-b from-white/30 to-white/5 shadow-sm z-10 ${
          hintRole ? 'border-cyan-300/90' : selected ? 'border-cyan-300' : ''
        }`}
      />

      {/* Glass Body */}
      <div
        className={`relative ${tubeWidth} ${tubeHeight} -mt-1 rounded-b-[2rem] overflow-hidden border-x-[2px] border-b-[3px] transition-colors duration-200 ${
          selected
            ? 'border-cyan-300/90 shadow-[0_0_24px_rgba(34,211,238,0.45)]'
            : solved
              ? 'border-emerald-300/80 shadow-[0_0_22px_rgba(16,185,129,0.35)]'
              : hintRole
                ? 'border-cyan-300/90 animate-hint-glow'
                : 'border-white/28 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.65)] group-hover:border-white/45'
        }`}
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 28%, rgba(255,255,255,0.01) 68%, rgba(255,255,255,0.14) 100%)',
        }}
      >
        {/* Liquid Stack (bottom to top) */}
        <div className="absolute inset-x-[3px] bottom-[3px] top-[6px] flex flex-col-reverse overflow-hidden rounded-b-[1.75rem]">
          {Array.from({ length: TUBE_CAPACITY }).map((_, slotIdx) => {
            const colorId = tube[slotIdx];
            if (!colorId) {
              return <div key={slotIdx} className="flex-1" />;
            }
            const visual = LIQUID_COLORS[colorId];
            const isTop = slotIdx === tube.length - 1;
            const sameBelow = slotIdx > 0 && tube[slotIdx - 1] === colorId;
            const sameAbove = slotIdx < tube.length - 1 && tube[slotIdx + 1] === colorId;

            return (
              <div
                key={slotIdx}
                className="relative flex-1 flex items-center justify-center transition-all duration-200"
                style={{
                  background: `linear-gradient(180deg, ${sameAbove ? visual.mid : visual.top} 0%, ${visual.mid} 45%, ${sameBelow ? visual.mid : visual.bottom} 100%)`,
                }}
              >
                {/* Top liquid meniscus curved highlight */}
                {isTop && (
                  <div
                    className="absolute inset-x-0 top-0 h-2 opacity-80"
                    style={{
                      background: `radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.7) 0%, ${visual.top} 60%, transparent 100%)`,
                    }}
                  />
                )}

                {/* Subtle rising micro-bubble on top layer */}
                {isTop && !solved && (
                  <span
                    className="absolute w-1.5 h-1.5 rounded-full bg-white/50 animate-bubble pointer-events-none"
                    style={{ left: `${25 + (index % 3) * 20}%`, bottom: '2px' }}
                  />
                )}

                {/* Colorblind accessibility symbol */}
                {colorblindSymbols && (
                  <span
                    className="text-xs font-bold opacity-85 select-none pointer-events-none"
                    style={{ color: visual.textColor }}
                    aria-hidden="true"
                  >
                    {visual.symbol}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Completed shimmer sweep */}
        {solved && (
          <div
            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12 animate-shimmer pointer-events-none"
            aria-hidden="true"
          />
        )}

        {/* Vertical specular glass reflection streaks */}
        <div
          className="absolute left-1.5 top-2 bottom-5 w-1.5 rounded-full bg-white/20 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute right-1.5 top-4 bottom-8 w-[2px] rounded-full bg-white/12 pointer-events-none"
          aria-hidden="true"
        />
      </div>
    </button>
  );
};
