// Game rules and state for Twinlight Harbor: which differences are found,
// score, mistakes, hints, timer, stars and scene unlocks. Rendering and
// input live elsewhere; this file only decides what a tap means.
import { LEVELS } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const POINTS_FIND = 100;
export const POINTS_WRONG = -30;
export const POINTS_HINT = -50;
export const HINTS_PER_SCENE = 3;

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createGame(saved = {}) {
  const state = {
    screen: SCREEN_TITLE,
    levelIndex: 0,
    found: new Set(),
    foundAt: new Map(),
    wrongMarks: [], // {x, y, panel, at} in picture space
    mistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    hintId: null,
    hintUntil: 0,
    score: 0,
    combo: 0,
    elapsed: 0,
    shakeUntil: 0,
    message: '',
    cursor: { panel: 1, x: 300, y: 280, visible: false },
    stars: saved.stars ?? [0, 0, 0],
    unlocked: saved.unlocked ?? 1,
    lastStars: 0,
    timeBonus: 0,
  };

  const level = () => LEVELS[state.levelIndex];
  const remaining = () => level().differences.length - state.found.size;

  function startLevel(index) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    state.found = new Set();
    state.foundAt = new Map();
    state.wrongMarks = [];
    state.mistakes = 0;
    state.hintsLeft = HINTS_PER_SCENE;
    state.hintsUsed = 0;
    state.hintId = null;
    state.score = 0;
    state.combo = 0;
    state.elapsed = 0;
    state.screen = SCREEN_PLAY;
    state.message = `Find all ${level().differences.length} differences — tap either picture.`;
    state.cursor = { panel: 1, x: 300, y: 280, visible: false };
  }

  function starsFor() {
    let stars = 3;
    if (state.mistakes > 2 || state.hintsUsed > 1 || state.elapsed > 240) stars = 2;
    if (state.mistakes > 5 || state.hintsUsed > 2 || state.elapsed > 420) stars = 1;
    return stars;
  }

  function finishScene(now) {
    state.timeBonus = Math.max(0, 300 - Math.floor(state.elapsed));
    state.score += state.timeBonus;
    state.lastStars = starsFor();
    state.stars[state.levelIndex] = Math.max(state.stars[state.levelIndex], state.lastStars);
    state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length, state.levelIndex + 2));
    state.screen = SCREEN_WIN;
    state.message = 'Scene complete!';
    return { type: 'win', at: now };
  }

  /** A tap at picture-space (x, y) on panel 0 (original) or 1 (changed). */
  function tapPicture(x, y, panel, now) {
    if (state.screen !== SCREEN_PLAY) return { type: 'none' };
    // Nearest unfound difference whose ring contains the tap wins; an
    // already-found ring is a gentle no-op rather than a mistake.
    let best = null;
    let bestDist = Infinity;
    for (const d of level().differences) {
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    if (best && state.found.has(best.id)) {
      state.message = `Already found: ${best.label}. ${remaining()} to go.`;
      return { type: 'already', diff: best };
    }
    if (best) {
      state.found.add(best.id);
      state.foundAt.set(best.id, now);
      state.combo += 1;
      const gained = POINTS_FIND + (state.combo - 1) * 10;
      state.score += gained;
      if (state.hintId === best.id) state.hintId = null;
      if (remaining() === 0) return { ...finishScene(now), diff: best, gained };
      state.message = `Found it — ${best.label}!  ${remaining()} remaining.`;
      return { type: 'found', diff: best, gained, combo: state.combo };
    }
    state.mistakes += 1;
    state.combo = 0;
    state.score = Math.max(0, state.score + POINTS_WRONG);
    state.elapsed += 5; // wrong taps cost five seconds on the clock
    state.shakeUntil = now + 0.35;
    state.wrongMarks.push({ x, y, panel, at: now });
    state.message = `Not there — ${remaining()} still hiding. (+5s)`;
    return { type: 'wrong' };
  }

  function useHint(now) {
    if (state.screen !== SCREEN_PLAY || state.hintsLeft <= 0 || remaining() === 0) return { type: 'none' };
    const unfound = level().differences.filter((d) => !state.found.has(d.id));
    const pick = unfound[Math.floor(Math.random() * unfound.length)];
    state.hintsLeft -= 1;
    state.hintsUsed += 1;
    state.score = Math.max(0, state.score + POINTS_HINT);
    state.hintId = pick.id;
    state.hintUntil = now + 3.2;
    state.message = 'Hint: look inside the pulsing ring…';
    return { type: 'hint', diff: pick };
  }

  function tick(dt, now) {
    if (state.screen === SCREEN_PLAY) state.elapsed += dt;
    if (state.hintId && now > state.hintUntil) state.hintId = null;
    state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 0.9);
  }

  return { state, level, remaining, startLevel, tapPicture, useHint, tick, starsFor };
}
