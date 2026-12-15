// All drawing for Twinlight Harbor: the two side-by-side pictures with
// their found-rings, the HUD with the big "how many remain" counter, the
// title / scene-select screen and the win celebration. Scene art itself
// lives in scenes.js; this file frames it and shows the game state.
import { circle, ellipse, fillRR, glow, line, rr, star, text, vGrad } from './art.js';
import { LEVELS, PICTURE_H, PICTURE_W } from './scenes.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, formatTime } from './game.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANELS = [
  { x: 24, y: 118, w: PICTURE_W, h: PICTURE_H, label: 'ORIGINAL' },
  { x: 656, y: 118, w: PICTURE_W, h: PICTURE_H, label: 'CHANGED — SPOT IT!' },
];

const INK = '#fdf6e3';
const MUTED = '#b9b3d9';
const GOLD = '#ffd166';
const GREEN = '#3ddc84';

function background(g) {
  vGrad(g, 0, 0, VIEW_W, VIEW_H, [[0, '#171433'], [0.55, '#241d4d'], [1, '#33235c']]);
  glow(g, 180, 60, 320, 'rgba(255,157,92,0.16)');
  glow(g, 1120, 720, 340, 'rgba(78,205,196,0.13)');
}

function button(g, b, opts = {}) {
  const { fill = 'rgba(255,255,255,0.10)', ink = INK, size = 19 } = opts;
  fillRR(g, b.x, b.y, b.w, b.h, 14, fill);
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = 1.6;
  rr(g, b.x, b.y, b.w, b.h, 14);
  g.stroke();
  text(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, ink, 'center', 700);
}

/** Clickable rectangles for the current screen (main.js hit-tests these). */
export function buttonsFor(state, muted) {
  if (state.screen === SCREEN_TITLE) {
    return LEVELS.map((lv, i) => ({
      id: `level-${i}`, x: 70 + i * 400, y: 252, w: 360, h: 372, label: lv.name,
      locked: i >= state.unlocked,
    }));
  }
  const hud = [
    { id: 'hint', x: 952, y: 26, w: 132, h: 52, label: `💡 Hint ×${state.hintsLeft}` },
    { id: 'restart', x: 1096, y: 26, w: 74, h: 52, label: '↻' },
    { id: 'levels', x: 1180, y: 26, w: 74, h: 52, label: '☰' },
    { id: 'mute', x: 866, y: 26, w: 74, h: 52, label: muted ? '🔇' : '🔊' },
  ];
  if (state.screen === SCREEN_WIN) {
    const next = state.levelIndex < LEVELS.length - 1;
    return [
      ...hud,
      ...(next ? [{ id: 'next', x: 470, y: 560, w: 340, h: 62, label: 'Next scene  ▶' }] : []),
      { id: 'replay', x: next ? 470 : 470, y: next ? 636 : 560, w: 164, h: 52, label: '↻ Replay' },
      { id: 'levels2', x: 646, y: next ? 636 : 560, w: 164, h: 52, label: '☰ Scenes' },
    ];
  }
  return hud;
}

function drawPicture(g, level, panel, changed, state, now) {
  const shake = state.screen === SCREEN_PLAY && now < state.shakeUntil
    ? Math.sin(now * 90) * 5 * (state.shakeUntil - now) : 0;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.55)';
  g.shadowBlur = 26;
  g.shadowOffsetY = 10;
  fillRR(g, panel.x + shake, panel.y, panel.w, panel.h, 18, '#000');
  g.restore();
  g.save();
  rr(g, panel.x + shake, panel.y, panel.w, panel.h, 18);
  g.clip();
  g.translate(panel.x + shake, panel.y);
  level.paint(g, (id) => changed && level.differences.some((d) => d.id === id));
  // found rings — drawn on BOTH pictures so the pair reads at a glance
  for (const d of level.differences) {
    if (!state.found.has(d.id)) continue;
    const age = now - (state.foundAt.get(d.id) ?? 0);
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.22 : 1;
    const r = (d.r - 6) * pop;
    g.strokeStyle = 'rgba(10,40,25,0.55)';
    g.lineWidth = 9;
    g.beginPath(); g.arc(d.x, d.y, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = GREEN;
    g.lineWidth = 5.5;
    g.beginPath(); g.arc(d.x, d.y, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 2;
    g.beginPath(); g.arc(d.x, d.y, r + 5, 0, Math.PI * 2); g.stroke();
    circle(g, d.x + r * 0.72, d.y - r * 0.72, 13, GREEN);
    line(g, d.x + r * 0.72 - 6, d.y - r * 0.72, d.x + r * 0.72 - 1.5, d.y - r * 0.72 + 5, '#0b3520', 3.4);
    line(g, d.x + r * 0.72 - 1.5, d.y - r * 0.72 + 5, d.x + r * 0.72 + 7, d.y - r * 0.72 - 5, '#0b3520', 3.4);
  }
  // hint ring pulses around one still-hidden difference
  if (state.hintId && state.screen === SCREEN_PLAY) {
    const d = level.differences.find((x) => x.id === state.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now * 6) * 0.10;
      g.strokeStyle = GOLD;
      g.lineWidth = 5;
      g.setLineDash([14, 10]);
      g.lineDashOffset = -now * 46;
      g.beginPath(); g.arc(d.x, d.y, (d.r + 8) * pulse, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
    }
  }
  // wrong-tap X marks fade out
  for (const m of state.wrongMarks) {
    if ((m.panel === 1) !== changed) continue;
    const fade = Math.max(0, 1 - (now - m.at) / 0.9);
    g.globalAlpha = fade;
    circle(g, m.x, m.y, 20, 'rgba(230,57,70,0.28)');
    line(g, m.x - 11, m.y - 11, m.x + 11, m.y + 11, '#ff5d73', 6);
    line(g, m.x + 11, m.y - 11, m.x - 11, m.y + 11, '#ff5d73', 6);
    g.globalAlpha = 1;
  }
  // keyboard crosshair
  if (state.cursor.visible && state.screen === SCREEN_PLAY && (state.cursor.panel === 1) === changed) {
    const { x, y } = state.cursor;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, 24, 0, Math.PI * 2); g.stroke();
    line(g, x - 34, y, x - 14, y, '#fff', 3); line(g, x + 14, y, x + 34, y, '#fff', 3);
    line(g, x, y - 34, x, y - 14, '#fff', 3); line(g, x, y + 14, x, y + 34, '#fff', 3);
    circle(g, x, y, 3.5, GOLD);
  }
  g.restore();
  // frame + label chip
  g.strokeStyle = changed ? 'rgba(255,209,102,0.75)' : 'rgba(255,255,255,0.35)';
  g.lineWidth = 3;
  rr(g, panel.x + shake, panel.y, panel.w, panel.h, 18);
  g.stroke();
  // Label sits above the frame so it never covers a difference or a ring.
  text(g, panel.label, panel.x + shake + 6, panel.y - 14, 17, changed ? GOLD : MUTED, 'left', 800);
}

function drawHud(g, game, muted) {
  const { state } = game;
  const level = game.level();
  const total = level.differences.length;
  const left = game.remaining();
  text(g, 'TWINLIGHT HARBOR', 28, 34, 25, INK, 'left', 900);
  text(g, `Scene ${state.levelIndex + 1} · ${level.name}`, 28, 68, 20, MUTED, 'left', 600);
  // the big remaining counter, dead centre
  fillRR(g, 452, 14, 376, 76, 20, 'rgba(255,209,102,0.14)');
  g.strokeStyle = 'rgba(255,209,102,0.65)';
  g.lineWidth = 2.4;
  rr(g, 452, 14, 376, 76, 20);
  g.stroke();
  text(g, `${left} LEFT TO FIND`, 640, 42, 36, GOLD, 'center', 900);
  text(g, `Found ${state.found.size} of ${total} differences`, 640, 74, 19, INK, 'center', 600);
  text(g, `⏱ ${formatTime(state.elapsed)}`, 348, 40, 24, INK, 'center', 800);
  text(g, `★ ${state.score}`, 348, 72, 20, GOLD, 'center', 700);
  for (const b of buttonsFor(state, muted)) {
    if (['hint', 'restart', 'levels', 'mute'].includes(b.id)) {
      button(g, b, b.id === 'hint'
        ? { fill: state.hintsLeft > 0 ? 'rgba(255,209,102,0.22)' : 'rgba(255,255,255,0.05)', size: 20 }
        : { size: 23 });
    }
  }
  // bottom strip: progress dots, message, controls
  for (let i = 0; i < total; i++) {
    const x = 44 + i * 40;
    if (i < state.found.size) {
      circle(g, x, 724, 14, GREEN);
      line(g, x - 6, 724, x - 1.5, 729, '#0b3520', 3.4);
      line(g, x - 1.5, 729, x + 7, 718, '#0b3520', 3.4);
    } else {
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = 2.4;
      g.beginPath(); g.arc(x, 724, 14, 0, Math.PI * 2); g.stroke();
      text(g, '?', x, 725, 17, MUTED, 'center', 800);
    }
  }
  text(g, state.message, 648, 718, 20, INK, 'center', 700);
  text(g, state.mistakes ? `Mistakes ${state.mistakes}` : 'No mistakes yet', 1256, 712, 17, MUTED, 'right', 600);
  text(g, 'Tap either picture · H hint · Arrows+Enter · M mute', 1256, 742, 14.5, MUTED, 'right', 500);
}

function drawTitle(g, game, now) {
  const { state } = game;
  text(g, 'TWINLIGHT HARBOR', 640, 92, 68, INK, 'center', 900);
  text(g, 'A spot-the-difference voyage in three little scenes', 640, 146, 27, GOLD, 'center', 600);
  text(g, 'Two near-identical pictures. Nine sneaky changes in each. Tap a change on either side to ring it.', 640, 192, 21, MUTED, 'center', 500);
  LEVELS.forEach((lv, i) => {
    const x = 70 + i * 400;
    const locked = i >= state.unlocked;
    fillRR(g, x, 252, 360, 372, 22, 'rgba(255,255,255,0.07)');
    g.strokeStyle = locked ? 'rgba(255,255,255,0.16)' : lv.accent;
    g.lineWidth = 2.6;
    rr(g, x, 252, 360, 372, 22);
    g.stroke();
    g.save();
    rr(g, x + 16, 268, 328, 258, 14);
    g.clip();
    g.translate(x + 16, 268);
    g.scale(328 / PICTURE_W, 258 / PICTURE_H);
    lv.paint(g, () => false);
    g.restore();
    if (locked) {
      fillRR(g, x + 16, 268, 328, 258, 14, 'rgba(15,12,36,0.62)');
      text(g, '🔒', x + 180, 382, 52, INK);
      text(g, 'Finish the scene before', x + 180, 436, 19, MUTED);
    }
    text(g, `${i + 1}. ${lv.name}`, x + 180, 550, 27, INK, 'center', 800);
    text(g, `${lv.subtitle} · 9 differences`, x + 180, 579, 16.5, MUTED, 'center', 500);
    for (let s = 0; s < 3; s++) {
      star(g, x + 140 + s * 40, 605, 12, s < state.stars[i] ? GOLD : 'rgba(255,255,255,0.22)');
    }
    if (!locked) text(g, '▶  PLAY', x + 292, 605, 19, lv.accent, 'center', 900);
  });
  const bob = Math.sin(now * 2.2) * 3;
  text(g, 'Wrong taps cost 30 points and 5 seconds · hints ring one hiding change · finish fast for 3 stars', 640, 686 + bob * 0.3, 20, MUTED, 'center', 500);
  text(g, 'Mouse, touch, or arrow keys + Enter', 640, 726, 18, MUTED, 'center', 500);
}

function drawWin(g, game, now, muted) {
  const { state } = game;
  const level = game.level();
  g.fillStyle = 'rgba(12,9,32,0.62)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  // confetti
  const cols = ['#ffd166', '#ff6b9d', '#4ecdc4', '#3ddc84', '#ff9d5c'];
  for (let i = 0; i < 90; i++) {
    const x = ((i * 137.5) % VIEW_W + Math.sin(now * 1.7 + i) * 14 + VIEW_W) % VIEW_W;
    const y = ((i * 89.3 + now * (46 + (i % 5) * 13)) % (VIEW_H + 40)) - 20;
    g.save();
    g.translate(x, y);
    g.rotate(now * 2 + i);
    fillRR(g, -6, -3, 12, 6, 2, cols[i % cols.length]);
    g.restore();
  }
  fillRR(g, 390, 150, 500, 560, 28, 'rgba(30,24,66,0.96)');
  g.strokeStyle = GOLD;
  g.lineWidth = 3;
  rr(g, 390, 150, 500, 560, 28);
  g.stroke();
  text(g, '🎉 SCENE COMPLETE!', 640, 214, 42, INK, 'center', 900);
  text(g, `${level.name} — all ${level.differences.length} differences found`, 640, 260, 21, MUTED, 'center', 600);
  for (let s = 0; s < 3; s++) {
    const pop = 1 + Math.max(0, Math.sin(now * 3 + s * 0.7)) * 0.08;
    star(g, 548 + s * 92, 336, 42 * pop, s < state.lastStars ? GOLD : 'rgba(255,255,255,0.18)');
  }
  const rows = [
    ['Time', formatTime(state.elapsed)],
    ['Mistakes', String(state.mistakes)],
    ['Hints used', String(state.hintsUsed)],
    ['Time bonus', `+${state.timeBonus}`],
    ['Score', String(state.score)],
  ];
  rows.forEach(([k, v], i) => {
    text(g, k, 500, 410 + i * 30, 21, MUTED, 'left', 600);
    text(g, v, 780, 410 + i * 30, 21, i === rows.length - 1 ? GOLD : INK, 'right', 800);
  });
  for (const b of buttonsFor(state, muted)) {
    if (b.id === 'next') button(g, b, { fill: 'rgba(61,220,132,0.30)', size: 25 });
    else if (b.id === 'replay' || b.id === 'levels2') button(g, b, { size: 20 });
  }
  ellipse(g, 640, 736, 0, 0, 'rgba(0,0,0,0)');
}

export function createRenderer(canvas) {
  const g = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
    offsetX = (canvas.width - VIEW_W * scale) / 2;
    offsetY = (canvas.height - VIEW_H * scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  /** Convert a pointer event to 1280x800 view coordinates. */
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
  }

  function draw(game, now, muted) {
    const { state } = game;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#120f2b';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    background(g);
    if (state.screen === SCREEN_TITLE) {
      drawTitle(g, game, now);
      return;
    }
    const level = game.level();
    drawPicture(g, level, PANELS[0], false, state, now);
    drawPicture(g, level, PANELS[1], true, state, now);
    // VS badge between the pictures
    circle(g, 640, 398, 27, '#2c2456');
    g.strokeStyle = GOLD;
    g.lineWidth = 2.6;
    g.beginPath(); g.arc(640, 398, 27, 0, Math.PI * 2); g.stroke();
    text(g, '≠', 640, 400, 30, GOLD, 'center', 900);
    drawHud(g, game, muted);
    if (state.screen === SCREEN_WIN) drawWin(g, game, now, muted);
  }

  return { draw, toView, resize };
}
