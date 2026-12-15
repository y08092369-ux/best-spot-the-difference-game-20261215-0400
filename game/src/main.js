// Boot, input and the frame loop for Twinlight Harbor. Pointer taps land
// on either picture (or a HUD button); the keyboard moves a crosshair with
// the arrow keys, switches picture with Tab, and marks with Enter/Space.
// H = hint, R = restart, M = mute, 1-3 = pick a scene, Esc = scene list.
//
// ?shot=harbor|festival|garden|win stages that screenshot scene instead
// of running the loop, paints it and sets window.__shotReady.
import { createAudio } from './audio.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createGame } from './game.js';
import { PANELS, buttonsFor, createRenderer } from './render.js';
import { stageShot } from './shots.js';

const SAVE_KEY = 'twinlight-harbor-progress-v1';
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const renderer = createRenderer(canvas);

function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return {
      stars: Array.isArray(parsed.stars) ? parsed.stars.slice(0, 3) : [0, 0, 0],
      unlocked: Math.max(1, Math.min(3, parsed.unlocked || 1)),
    };
  } catch {
    return {};
  }
}

const game = createGame(loadSave());
const { state } = game;

function save() {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({ stars: state.stars, unlocked: state.unlocked }));
  } catch {
    // Storage can be off (private windows): progress then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

function nowSeconds() {
  return performance.now() / 1000;
}

function handleResult(result) {
  if (result.type === 'found') audio.found(result.combo);
  else if (result.type === 'win') { audio.found(4); audio.win(); save(); }
  else if (result.type === 'wrong') audio.wrong();
  else if (result.type === 'hint') audio.hint();
  else if (result.type === 'already') audio.click();
  if (state.message) announce(state.message);
}

function pressButton(id) {
  audio.unlock();
  if (id.startsWith('level-')) {
    const index = Number(id.slice(6));
    if (index < state.unlocked) {
      audio.click();
      game.startLevel(index);
      announce(`${game.level().name}. Find ${game.level().differences.length} differences.`);
    } else {
      audio.wrong();
    }
  } else if (id === 'hint') {
    handleResult(game.useHint(nowSeconds()));
  } else if (id === 'restart' || id === 'replay') {
    audio.click();
    game.startLevel(state.levelIndex);
  } else if (id === 'levels' || id === 'levels2') {
    audio.click();
    state.screen = SCREEN_TITLE;
    announce('Choose a scene.');
  } else if (id === 'next') {
    audio.click();
    game.startLevel(Math.min(2, state.levelIndex + 1));
  } else if (id === 'mute') {
    audio.toggleMute();
    if (!audio.muted) audio.click();
  }
}

function onPointer(event) {
  event.preventDefault();
  audio.unlock();
  const p = renderer.toView(event);
  // Buttons first (win-card buttons overlap the pictures).
  const buttons = buttonsFor(state, audio.muted);
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  if (state.screen !== SCREEN_PLAY) return;
  for (let panel = 0; panel < 2; panel++) {
    const rect = PANELS[panel];
    if (p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h) {
      state.cursor = { panel, x: p.x - rect.x, y: p.y - rect.y, visible: false };
      handleResult(game.tapPicture(p.x - rect.x, p.y - rect.y, panel, nowSeconds()));
      return;
    }
  }
}

function onKey(event) {
  const key = event.key;
  audio.unlock();
  if (key === 'm' || key === 'M') { pressButton('mute'); return; }
  if (state.screen === SCREEN_TITLE) {
    if (['1', '2', '3'].includes(key)) pressButton(`level-${Number(key) - 1}`);
    return;
  }
  if (key === 'Escape') { pressButton('levels'); return; }
  if (state.screen === SCREEN_WIN) {
    if (key === 'Enter' || key === ' ') pressButton(state.levelIndex < 2 ? 'next' : 'replay');
    if (key === 'r' || key === 'R') pressButton('replay');
    return;
  }
  const cursor = state.cursor;
  const step = event.shiftKey ? 42 : 18;
  if (key === 'ArrowLeft') { cursor.x = Math.max(8, cursor.x - step); cursor.visible = true; }
  else if (key === 'ArrowRight') { cursor.x = Math.min(592, cursor.x + step); cursor.visible = true; }
  else if (key === 'ArrowUp') { cursor.y = Math.max(8, cursor.y - step); cursor.visible = true; }
  else if (key === 'ArrowDown') { cursor.y = Math.min(552, cursor.y + step); cursor.visible = true; }
  else if (key === 'Tab') { cursor.panel = cursor.panel === 0 ? 1 : 0; cursor.visible = true; }
  else if (key === 'Enter' || key === ' ') {
    cursor.visible = true;
    handleResult(game.tapPicture(cursor.x, cursor.y, cursor.panel, nowSeconds()));
  } else if (key === 'h' || key === 'H') handleResult(game.useHint(nowSeconds()));
  else if (key === 'r' || key === 'R') pressButton('restart');
  else return;
  event.preventDefault();
}

if (shot) {
  stageShot(shot, game);
  let painted = 0;
  const paint = () => {
    // Fixed clock: hint pulse and confetti sit at a readable phase.
    renderer.draw(game, 2.4, false);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKey);
  announce('Twinlight Harbor. Choose a scene and spot nine differences in each pair of pictures.');
  let last = performance.now();
  const frame = (t) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    game.tick(dt, t / 1000);
    renderer.draw(game, t / 1000, audio.muted);
  };
  requestAnimationFrame(frame);
}
