// Tiny canvas painting kit shared by every scene: soft shapes, gradients,
// glows and silhouettes. All Twinlight Harbor art is drawn with these —
// there are no image files, fonts or network requests anywhere in the game.

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function fillRR(g, x, y, w, h, r, color) {
  g.fillStyle = color;
  rr(g, x, y, w, h, r);
  g.fill();
}

export function circle(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

export function ellipse(g, x, y, rx, ry, color, rot = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  g.fill();
}

export function poly(g, points, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
  g.closePath();
  g.fill();
}

export function line(g, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = cap;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

export function vGrad(g, x, y, w, h, stops) {
  const grad = g.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
}

export function glow(g, x, y, r, color) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** A puffy storybook cloud centred on (x, y), `s` roughly its half-width. */
export function cloud(g, x, y, s, color, shade) {
  ellipse(g, x, y + s * 0.18, s, s * 0.34, shade);
  circle(g, x - s * 0.55, y + s * 0.05, s * 0.42, color);
  circle(g, x - s * 0.1, y - s * 0.22, s * 0.55, color);
  circle(g, x + s * 0.45, y - s * 0.05, s * 0.45, color);
  ellipse(g, x, y + s * 0.12, s * 0.95, s * 0.32, color);
}

/** A little gull / bird: two arcs meeting at the body. */
export function bird(g, x, y, s, color) {
  g.strokeStyle = color;
  g.lineWidth = Math.max(2, s * 0.16);
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x - s * 0.55, y, s * 0.55, Math.PI * 1.15, Math.PI * 1.95);
  g.stroke();
  g.beginPath();
  g.arc(x + s * 0.55, y, s * 0.55, Math.PI * 1.05, Math.PI * 1.85);
  g.stroke();
}

export function star(g, x, y, r, color, rot = -Math.PI / 2) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
}

/** Deterministic pseudo-random in [0,1) from an integer seed (stable scenery). */
export function seeded(n) {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Scatter `count` tiny sparkles/stars in a box, identical on both pictures. */
export function sparkles(g, count, x, y, w, h, color, seedBase, maxR = 2.2) {
  for (let i = 0; i < count; i++) {
    const sx = x + seeded(seedBase + i * 3) * w;
    const sy = y + seeded(seedBase + i * 3 + 1) * h;
    const r = 0.8 + seeded(seedBase + i * 3 + 2) * maxR;
    circle(g, sx, sy, r, color);
  }
}

export function text(g, str, x, y, size, color, align = 'center', weight = 700, font = 'system-ui, sans-serif') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
