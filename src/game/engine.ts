import { TUBE_CAPACITY, type HintResult, type LiquidColor, type MoveRecord, type Tube } from '../types/game';

export function cloneTubes(tubes: Tube[]): Tube[] {
  return tubes.map((t) => [...t]);
}

export function getTopColor(tube: Tube): LiquidColor | null {
  return tube.length > 0 ? tube[tube.length - 1] : null;
}

export function getTopRunLength(tube: Tube): number {
  if (tube.length === 0) return 0;
  const top = tube[tube.length - 1];
  let count = 0;
  for (let i = tube.length - 1; i >= 0; i--) {
    if (tube[i] === top) count++;
    else break;
  }
  return count;
}

export function isTubeUniform(tube: Tube): boolean {
  if (tube.length === 0) return true;
  const first = tube[0];
  for (let i = 1; i < tube.length; i++) {
    if (tube[i] !== first) return false;
  }
  return true;
}

export function isTubeSolved(tube: Tube): boolean {
  return tube.length === 0 || (tube.length === TUBE_CAPACITY && isTubeUniform(tube));
}

export function isPuzzleSolved(tubes: Tube[]): boolean {
  for (let i = 0; i < tubes.length; i++) {
    if (!isTubeSolved(tubes[i])) return false;
  }
  return true;
}

export function getPourAmount(tubes: Tube[], from: number, to: number): number {
  if (from === to) return 0;
  const src = tubes[from];
  const dst = tubes[to];
  if (!src || !dst || src.length === 0 || dst.length >= TUBE_CAPACITY) return 0;

  const topSrc = src[src.length - 1];
  if (dst.length > 0 && dst[dst.length - 1] !== topSrc) return 0;

  const run = getTopRunLength(src);
  const space = TUBE_CAPACITY - dst.length;
  return Math.min(run, space);
}

export function canPour(tubes: Tube[], from: number, to: number): boolean {
  return getPourAmount(tubes, from, to) > 0;
}

export function applyPour(
  tubes: Tube[],
  from: number,
  to: number
): { tubes: Tube[]; move: MoveRecord } | null {
  const amount = getPourAmount(tubes, from, to);
  if (amount <= 0) return null;

  const next = cloneTubes(tubes);
  const color = next[from][next[from].length - 1];
  for (let i = 0; i < amount; i++) {
    next[to].push(next[from].pop() as LiquidColor);
  }
  return {
    tubes: next,
    move: { from, to, color, amount },
  };
}

export function undoMove(tubes: Tube[], move: MoveRecord): Tube[] {
  const next = cloneTubes(tubes);
  for (let i = 0; i < move.amount; i++) {
    const popped = next[move.to].pop();
    if (popped) next[move.from].push(popped);
  }
  return next;
}

export function getValidMoves(tubes: Tube[]): MoveRecord[] {
  const moves: MoveRecord[] = [];
  for (let from = 0; from < tubes.length; from++) {
    const src = tubes[from];
    if (src.length === 0) continue;
    // Skip already completed full mono-color tubes
    if (src.length === TUBE_CAPACITY && isTubeUniform(src)) continue;

    const topRun = getTopRunLength(src);
    const srcIsUniform = topRun === src.length;
    const color = src[src.length - 1];

    let usedEmptyTarget = false;
    for (let to = 0; to < tubes.length; to++) {
      if (from === to) continue;
      const dst = tubes[to];
      if (dst.length >= TUBE_CAPACITY) continue;

      if (dst.length === 0) {
        // Pointless to pour an already mono-color tube into an empty tube
        if (srcIsUniform) continue;
        // Avoid duplicating symmetric empty destinations
        if (usedEmptyTarget) continue;
        usedEmptyTarget = true;
        moves.push({ from, to, color, amount: Math.min(topRun, TUBE_CAPACITY) });
      } else if (dst[dst.length - 1] === color) {
        const space = TUBE_CAPACITY - dst.length;
        const amount = Math.min(topRun, space);
        moves.push({ from, to, color, amount });
      }
    }
  }
  return moves;
}

export function isDeadlocked(tubes: Tube[]): boolean {
  if (isPuzzleSolved(tubes)) return false;
  return getValidMoves(tubes).length === 0;
}

function canonicalStateKey(tubes: Tube[]): string {
  const parts = tubes.map((t) => t.join(','));
  parts.sort();
  return parts.join('|');
}

function scoreMove(tubes: Tube[], move: MoveRecord): number {
  const src = tubes[move.from];
  const dst = tubes[move.to];
  let score = 0;

  // Prefer finishing a mono-color tube
  if (dst.length > 0 && isTubeUniform(dst) && dst.length + move.amount === TUBE_CAPACITY) {
    score += 120;
  }
  // Prefer pouring matching runs onto mono-color tubes
  if (dst.length > 0 && isTubeUniform(dst)) {
    score += 55 + move.amount * 8;
  } else if (dst.length > 0) {
    score += 30 + move.amount * 6;
  }
  // Clearing the top run to expose a new color underneath is great
  const topRun = getTopRunLength(src);
  if (move.amount === topRun) {
    score += 24;
    // Emptying a mixed tube completely is awesome
    if (src.length === topRun) score += 28;
  } else {
    // Splitting a run across a non-empty tube is less desirable
    score -= 18;
  }
  // Avoid pouring into empty unless it uncovers a blocked tube
  if (dst.length === 0) {
    score -= 10;
    if (src.length > topRun) score += 20;
  }
  return score;
}

/**
 * Finds the best hint move using bounded BFS/best-first search with canonical state hashing.
 * Fast enough for low-end Android phones while providing genuine solved paths.
 */
export function getHint(tubes: Tube[], maxNodes = 4500): HintResult | null {
  if (isPuzzleSolved(tubes)) return null;
  const rootMoves = getValidMoves(tubes);
  if (rootMoves.length === 0) return null;

  // Fast greedy-ordered DFS/BFS hybrid search for an exact winning first move
  interface Node {
    state: Tube[];
    firstMove: MoveRecord;
    depth: number;
    priority: number;
  }

  const visited = new Set<string>();
  visited.add(canonicalStateKey(tubes));

  const queue: Node[] = [];
  const scoredRoots = rootMoves
    .map((m) => ({ move: m, score: scoreMove(tubes, m) }))
    .sort((a, b) => b.score - a.score);

  for (const item of scoredRoots) {
    const applied = applyPour(tubes, item.move.from, item.move.to);
    if (!applied) continue;
    if (isPuzzleSolved(applied.tubes)) {
      return {
        ...item.move,
        reason: 'complete',
      };
    }
    const key = canonicalStateKey(applied.tubes);
    if (!visited.has(key)) {
      visited.add(key);
      queue.push({
        state: applied.tubes,
        firstMove: item.move,
        depth: 1,
        priority: item.score,
      });
    }
  }

  let nodesExplored = 0;
  while (queue.length > 0 && nodesExplored < maxNodes) {
    // Light best-first pop from front of top candidates
    queue.sort((a, b) => b.priority - a.priority || a.depth - b.depth);
    const current = queue.shift() as Node;
    nodesExplored++;

    if (current.depth >= 24) continue;
    const moves = getValidMoves(current.state);
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const applied = applyPour(current.state, m.from, m.to);
      if (!applied) continue;
      if (isPuzzleSolved(applied.tubes)) {
        return {
          ...current.firstMove,
          reason: 'solver',
        };
      }
      const key = canonicalStateKey(applied.tubes);
      if (visited.has(key)) continue;
      visited.add(key);
      const h = scoreMove(current.state, m);
      // Add slight bonus for solved tubes count
      let solvedBonus = 0;
      for (let t = 0; t < applied.tubes.length; t++) {
        if (isTubeSolved(applied.tubes[t])) solvedBonus += 15;
      }
      queue.push({
        state: applied.tubes,
        firstMove: current.firstMove,
        depth: current.depth + 1,
        priority: h + solvedBonus - current.depth * 3,
      });
      if (queue.length > 1600) {
        queue.length = 1200;
      }
    }
  }

  // Fallback to highest-scoring tactical move
  const best = scoredRoots[0].move;
  const dst = tubes[best.to];
  let reason: HintResult['reason'] = 'merge';
  if (dst.length === 0) reason = 'empty';
  else if (isTubeUniform(dst) && dst.length + best.amount === TUBE_CAPACITY) reason = 'complete';
  return { ...best, reason };
}

export function calculateStars(moves: number, parMoves: number): number {
  if (moves <= Math.ceil(parMoves * 1.15)) return 3;
  if (moves <= Math.ceil(parMoves * 1.5)) return 2;
  return 1;
}

export function calculateLevelScore(stars: number, moves: number, parMoves: number, timeSec: number): number {
  const starBonus = stars * 200;
  const efficiency = Math.max(0, Math.round((parMoves / Math.max(moves, 1)) * 300));
  const speedBonus = Math.max(0, 180 - Math.min(timeSec, 180));
  return starBonus + efficiency + speedBonus;
}
