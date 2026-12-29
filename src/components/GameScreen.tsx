import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Home,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Star,
  Undo2,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Translations } from '../constants/i18n';
import type {
  GameSettings,
  HintResult,
  LevelDef,
  MoveRecord,
  PourAnimationState,
  Tube,
} from '../types/game';
import {
  applyPour,
  calculateStars,
  cloneTubes,
  getHint,
  isDeadlocked,
  isPuzzleSolved,
  isTubeSolved,
  undoMove,
} from '../game/engine';
import { TUBE_CAPACITY } from '../types/game';
import { TubeView } from './TubeView';
import { PourStream } from './PourStream';
import { soundService } from '../services/sound';

interface GameScreenProps {
  t: Translations;
  level: LevelDef;
  settings: GameSettings;
  hintsRemaining: number;
  bestMovesForLevel: number | null;
  onComplete: (result: { level: LevelDef; moves: number; stars: number; timeSec: number }) => void;
  onNextLevel: () => void;
  onGoHome: () => void;
  onConsumeHint: () => void;
  onRequestMoreHints: () => void;
  onWatchAdForHint: () => void;
  onToggleSfx: () => void;
  onToggleVibration: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  t,
  level,
  settings,
  hintsRemaining,
  bestMovesForLevel,
  onComplete,
  onNextLevel,
  onGoHome,
  onConsumeHint,
  onRequestMoreHints,
  onWatchAdForHint,
  onToggleSfx,
  onToggleVibration,
}) => {
  const [tubes, setTubes] = useState<Tube[]>(() => cloneTubes(level.initialTubes));
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hint, setHint] = useState<HintResult | null>(null);
  const [shakingIdx, setShakingIdx] = useState<number | null>(null);
  const [pourAnim, setPourAnim] = useState<PourAnimationState | null>(null);
  const [streamCoords, setStreamCoords] = useState<{ fromX: number; fromY: number; toX: number; toY: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const tubeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const busyRef = useRef(false);
  const reportedWinRef = useRef(false);

  // Reset state whenever level changes
  useEffect(() => {
    setTubes(cloneTubes(level.initialTubes));
    setHistory([]);
    setSelectedIdx(null);
    setHint(null);
    setShakingIdx(null);
    setPourAnim(null);
    setStreamCoords(null);
    setPaused(false);
    setCompleted(false);
    setEarnedStars(0);
    setElapsedSec(0);
    setNotice(null);
    busyRef.current = false;
    reportedWinRef.current = false;
  }, [level.id, level.dailyDate]);

  // Timer ticking only while actively playing
  useEffect(() => {
    if (paused || completed) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused, completed]);

  const deadlocked = useMemo(
    () => !completed && !pourAnim && isDeadlocked(tubes),
    [tubes, completed, pourAnim]
  );

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 1800);
  }, []);

  const handleRestart = useCallback(() => {
    soundService.playClick();
    setTubes(cloneTubes(level.initialTubes));
    setHistory([]);
    setSelectedIdx(null);
    setHint(null);
    setShakingIdx(null);
    setPourAnim(null);
    setStreamCoords(null);
    setPaused(false);
    setCompleted(false);
    setElapsedSec(0);
    busyRef.current = false;
    reportedWinRef.current = false;
  }, [level.initialTubes]);

  const handleUndo = useCallback(() => {
    if (busyRef.current || completed || history.length === 0) return;
    soundService.playDeselect();
    const last = history[history.length - 1];
    setTubes((prev) => undoMove(prev, last));
    setHistory((prev) => prev.slice(0, -1));
    setSelectedIdx(null);
    setHint(null);
  }, [completed, history]);

  const handleHint = useCallback(() => {
    if (busyRef.current || completed || paused) return;
    if (hintsRemaining <= 0) {
      soundService.playInvalid();
      onRequestMoreHints();
      return;
    }
    const found = getHint(tubes);
    if (!found) {
      soundService.playInvalid();
      showNotice(t.noMovesLeft);
      return;
    }
    onConsumeHint();
    soundService.playHint();
    setHint(found);
    setSelectedIdx(found.from);
  }, [completed, hintsRemaining, onConsumeHint, onRequestMoreHints, paused, showNotice, t.noMovesLeft, tubes]);

  const handleTubeSelect = useCallback(
    (index: number) => {
      if (paused || completed || busyRef.current) return;
      soundService.unlock();

      // Deselect if tapping the same tube
      if (selectedIdx === index) {
        soundService.playDeselect();
        setSelectedIdx(null);
        return;
      }

      // First selection
      if (selectedIdx === null) {
        if (tubes[index].length === 0) {
          soundService.playInvalid();
          setShakingIdx(index);
          window.setTimeout(() => setShakingIdx(null), 320);
          return;
        }
        soundService.playSelect();
        setSelectedIdx(index);
        return;
      }

      // Attempt pour from selectedIdx -> index
      const result = applyPour(tubes, selectedIdx, index);
      if (!result) {
        // Smart UX: if user taps another non-empty tube, check if switching selection makes more sense when dst isn't compatible
        soundService.playInvalid();
        setShakingIdx(index);
        window.setTimeout(() => setShakingIdx(null), 320);
        setSelectedIdx(null);
        return;
      }

      // Measure screen positions for curved liquid stream arc
      const fromEl = tubeRefs.current[selectedIdx];
      const toEl = tubeRefs.current[index];
      if (fromEl && toEl) {
        const f = fromEl.getBoundingClientRect();
        const d = toEl.getBoundingClientRect();
        const dirRight = d.left >= f.left;
        setStreamCoords({
          fromX: f.left + f.width * (dirRight ? 0.78 : 0.22),
          fromY: f.top + 8,
          toX: d.left + d.width * 0.5,
          toY: d.top + Math.max(18, d.height * 0.42),
        });
      }

      busyRef.current = true;
      setHint(null);
      setPourAnim({
        from: selectedIdx,
        to: index,
        color: result.move.color,
        amount: result.move.amount,
      });
      soundService.playPour(result.move.amount);

      const wasDstSolved = result.tubes[index].length === TUBE_CAPACITY && isTubeSolved(result.tubes[index]);
      const solvedAll = isPuzzleSolved(result.tubes);

      window.setTimeout(() => {
        setTubes(result.tubes);
        setHistory((prev) => [...prev, result.move]);
        setSelectedIdx(null);
        setPourAnim(null);
        setStreamCoords(null);
        busyRef.current = false;

        if (solvedAll && !reportedWinRef.current) {
          reportedWinRef.current = true;
          const totalMoves = history.length + 1;
          const stars = calculateStars(totalMoves, level.parMoves);
          setEarnedStars(stars);
          setCompleted(true);
          soundService.playWin();
          onComplete({
            level,
            moves: totalMoves,
            stars,
            timeSec: elapsedSec,
          });
        } else if (wasDstSolved) {
          soundService.playTubeComplete();
        }
      }, 360);
    },
    [completed, elapsedSec, history.length, level, onComplete, paused, selectedIdx, tubes]
  );

  // Keyboard shortcuts for desktop players (U undo, R restart, H hint, P/Esc pause)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'u' || e.key === 'U' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        handleUndo();
      } else if (e.key === 'r' || e.key === 'R') {
        handleRestart();
      } else if (e.key === 'h' || e.key === 'H') {
        handleHint();
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (!completed) setPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [completed, handleHint, handleRestart, handleUndo]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  // Adaptive row layout so 4..14 tubes always fit comfortably in portrait & landscape
  const rows = useMemo(() => {
    const count = tubes.length;
    if (count <= 5) return [tubes.map((_, i) => i)];
    if (count <= 8) {
      const split = Math.ceil(count / 2);
      return [
        tubes.slice(0, split).map((_, i) => i),
        tubes.slice(split).map((_, i) => i + split),
      ];
    }
    const split = Math.ceil(count / 2);
    return [
      tubes.slice(0, split).map((_, i) => i),
      tubes.slice(split).map((_, i) => i + split),
    ];
  }, [tubes]);

  const compactTubes = tubes.length >= 11;

  return (
    <div className="min-h-dvh w-full max-w-4xl mx-auto flex flex-col justify-between px-3 sm:px-6 pt-safe pb-safe select-none">
      {/* Top Compact HUD */}
      <header className="flex items-center justify-between gap-2 py-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onGoHome();
            }}
            aria-label={t.home}
            className="glass-button w-11 h-11 rounded-2xl flex items-center justify-center text-slate-200 cursor-pointer"
          >
            <Home className="w-5 h-5" />
          </button>
          <div>
            <div className="font-display text-base sm:text-lg font-bold text-white leading-tight whitespace-nowrap">
              {level.isDaily ? t.dailyChallenge : `${t.level} ${level.id}`}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 tabular-nums whitespace-nowrap">
              {t.difficultyLabel[level.difficulty]} · {t.par} {level.parMoves}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 tabular-nums">
          <div className="text-right">
            <div className="text-[10px] text-slate-400">{t.moves}</div>
            <div className="text-sm sm:text-base font-bold text-cyan-300 leading-tight">
              {history.length}
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-[10px] text-slate-400">{t.time}</div>
            <div className="text-sm sm:text-base font-bold text-slate-100 leading-tight">
              {formatTime(elapsedSec)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setPaused(true);
            }}
            aria-label={t.pause}
            className="glass-button w-11 h-11 rounded-2xl flex items-center justify-center text-slate-200 cursor-pointer"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Playfield */}
      <main className="flex-1 flex flex-col items-center justify-center py-4 sm:py-6 relative">
        <div className="text-xs text-slate-400 mb-5 min-h-[18px] text-center">
          {notice ? (
            <span className="text-cyan-300 font-medium">{notice}</span>
          ) : selectedIdx === null ? (
            t.tapToSelect
          ) : (
            <span className="text-cyan-200">{t.tapToPour}</span>
          )}
        </div>

        <div className="flex flex-col items-center justify-center gap-8 sm:gap-10 w-full">
          {rows.map((rowIndices, rowIdx) => (
            <div
              key={rowIdx}
              className="flex items-end justify-center gap-2.5 sm:gap-4 flex-wrap"
            >
              {rowIndices.map((tubeIdx) => {
                const isPouring = pourAnim?.from === tubeIdx;
                const isReceiving = pourAnim?.to === tubeIdx;
                const tiltDir: 1 | -1 =
                  pourAnim && isPouring
                    ? pourAnim.to >= pourAnim.from
                      ? 1
                      : -1
                    : 1;
                const hintRole =
                  hint?.from === tubeIdx ? 'from' : hint?.to === tubeIdx ? 'to' : null;

                return (
                  <TubeView
                    key={tubeIdx}
                    tube={tubes[tubeIdx]}
                    index={tubeIdx}
                    selected={selectedIdx === tubeIdx}
                    hintRole={hintRole}
                    shaking={shakingIdx === tubeIdx}
                    pouringOut={isPouring}
                    pourTiltDir={tiltDir}
                    receiving={isReceiving}
                    colorblindSymbols={settings.colorblindSymbols}
                    compact={compactTubes}
                    onSelect={handleTubeSelect}
                    innerRef={(el) => {
                      tubeRefs.current[tubeIdx] = el;
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Deadlock Banner */}
        {deadlocked && (
          <div className="mt-6 glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-center gap-3 border-amber-400/35 animate-pop-in">
            <div className="text-center sm:text-left">
              <div className="text-sm font-semibold text-amber-300">{t.noMovesLeft}</div>
              <div className="text-xs text-slate-300">{t.noMovesHint}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                className="glass-button px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-100 cursor-pointer whitespace-nowrap"
              >
                {t.undo}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="primary-cta px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                {t.restart}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Thumb-Zone Controls */}
      <nav
        aria-label="Game controls"
        className="glass-panel rounded-3xl p-2 grid grid-cols-4 gap-2 max-w-md w-full mx-auto mb-1"
      >
        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0 || completed}
          className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-2xl min-h-[56px] text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
        >
          <Undo2 className="w-5 h-5" />
          <span className="text-[11px] font-medium whitespace-nowrap">{t.undo}</span>
        </button>

        <button
          type="button"
          onClick={handleRestart}
          className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-2xl min-h-[56px] text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="text-[11px] font-medium whitespace-nowrap">{t.restart}</span>
        </button>

        <button
          type="button"
          onClick={handleHint}
          disabled={completed}
          className="relative flex flex-col items-center justify-center gap-1 py-2.5 rounded-2xl min-h-[56px] text-cyan-300 hover:bg-cyan-500/15 disabled:opacity-35 transition-colors cursor-pointer"
        >
          <Lightbulb className="w-5 h-5" />
          <span className="text-[11px] font-medium whitespace-nowrap tabular-nums">
            {t.hint} ({hintsRemaining})
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSfx}
          className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-2xl min-h-[56px] text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
        >
          {settings.sfxEnabled ? <Volume2 className="w-5 h-5 text-emerald-300" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
          <span className="text-[11px] font-medium whitespace-nowrap">
            {settings.sfxEnabled ? t.on : t.off}
          </span>
        </button>
      </nav>

      {/* Pouring liquid arc overlay */}
      {pourAnim && streamCoords && (
        <PourStream
          color={pourAnim.color}
          fromX={streamCoords.fromX}
          fromY={streamCoords.fromY}
          toX={streamCoords.toX}
          toY={streamCoords.toY}
        />
      )}

      {/* Pause Modal */}
      {paused && !completed && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl w-full max-w-sm p-6 space-y-5 animate-pop-in">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">{t.pausedTitle}</h2>
              <button
                type="button"
                onClick={() => setPaused(false)}
                aria-label={t.resume}
                className="w-10 h-10 rounded-xl glass-button flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onToggleSfx}
                className="w-full glass-button rounded-2xl px-4 py-3 flex items-center justify-between text-sm text-slate-100 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  {settings.sfxEnabled ? <Volume2 className="w-4 h-4 text-cyan-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                  {t.sfx}
                </span>
                <span className={settings.sfxEnabled ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
                  {settings.sfxEnabled ? t.on : t.off}
                </span>
              </button>
              <button
                type="button"
                onClick={onToggleVibration}
                className="w-full glass-button rounded-2xl px-4 py-3 flex items-center justify-between text-sm text-slate-100 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Vibrate className={`w-4 h-4 ${settings.vibrationEnabled ? 'text-violet-300' : 'text-slate-400'}`} />
                  {t.vibration}
                </span>
                <span className={settings.vibrationEnabled ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
                  {settings.vibrationEnabled ? t.on : t.off}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  onWatchAdForHint();
                }}
                className="w-full glass-button rounded-2xl px-4 py-3 flex items-center justify-between text-sm text-cyan-200 border-cyan-400/25 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Lightbulb className="w-4 h-4 text-cyan-300" />
                  {t.watchAdForHints}
                </span>
                <span className="text-xs text-slate-400 tabular-nums">({hintsRemaining})</span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="primary-cta w-full h-12 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                {t.resume}
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="glass-button h-11 rounded-2xl text-sm font-medium text-slate-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.restart}
                </button>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="glass-button h-11 rounded-2xl text-sm font-medium text-slate-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  {t.home}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Level Complete Modal */}
      {completed && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden">
          {/* Lightweight CSS confetti particles */}
          <div className="pointer-events-none fixed inset-0 flex justify-center overflow-hidden" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, idx) => (
              <span
                key={idx}
                className="absolute top-1/4 w-2.5 h-2.5 rounded-sm animate-confetti"
                style={{
                  left: `${10 + (idx * 4.7) % 80}%`,
                  animationDelay: `${(idx % 6) * 80}ms`,
                  backgroundColor: ['#22d3ee', '#a78bfa', '#f43f5e', '#10b981', '#fbbf24'][idx % 5],
                }}
              />
            ))}
          </div>

          <div className="glass-panel rounded-3xl w-full max-w-sm p-7 text-center space-y-5 relative z-10 animate-pop-in">
            <h2 className="font-display text-2xl font-bold text-white">
              {level.isDaily ? t.dailyComplete : t.levelComplete}
            </h2>

            <div className="flex items-center justify-center gap-3 py-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-11 h-11 animate-star-pop ${
                    s <= earnedStars
                      ? 'fill-amber-300 text-amber-300 drop-shadow-[0_0_14px_rgba(251,191,36,0.55)]'
                      : 'text-slate-600'
                  }`}
                  style={{ animationDelay: `${s * 110}ms` }}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/10 tabular-nums">
              <div>
                <div className="text-[11px] text-slate-400">{t.moves}</div>
                <div className="text-lg font-bold text-cyan-300">{history.length}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{t.time}</div>
                <div className="text-lg font-bold text-slate-100">{formatTime(elapsedSec)}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{t.best}</div>
                <div className="text-lg font-bold text-emerald-300">
                  {bestMovesForLevel ? Math.min(bestMovesForLevel, history.length) : history.length}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {!level.isDaily && level.id < 500 && (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="primary-cta w-full h-13 rounded-2xl text-base font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  {t.nextLevel}
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="glass-button h-11 rounded-2xl text-sm font-medium text-slate-100 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.replay}
                </button>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="glass-button h-11 rounded-2xl text-sm font-medium text-slate-100 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  {t.home}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
