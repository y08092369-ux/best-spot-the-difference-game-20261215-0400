// The three hand-painted Twinlight Harbor scenes and their differences.
//
// Every scene is painted twice from the same code: the left picture with
// `diff(id)` always false, the right picture with `diff(id)` true for each
// listed difference. So a difference is a real programmatic variant — an
// object removed, recoloured, added or changed — never a pasted overlay,
// and each difference's (x, y, r) in the 600x560 picture space is exactly
// where its painter draws the changing element, which is what the click
// hit-test in game.js uses.
import { bird, circle, cloud, ellipse, fillRR, glow, line, poly, seeded, sparkles, star, text, vGrad } from './art.js';

export const PICTURE_W = 600;
export const PICTURE_H = 560;

function lantern(g, x, y, r, color, core = '#ffe9b0') {
  glow(g, x, y, r * 2.1, 'rgba(255,190,90,0.35)');
  ellipse(g, x, y, r, r * 0.82, color);
  ellipse(g, x, y, r * 0.55, r * 0.8, core);
  fillRR(g, x - r * 0.35, y - r * 0.95, r * 0.7, 5, 2, '#7a4a21');
  line(g, x, y + r * 0.82, x, y + r * 1.45, '#e8b34b', 2.5);
}

function windowPane(g, x, y, w, h, lit) {
  fillRR(g, x - 3, y - 3, w + 6, h + 6, 4, '#4a3226');
  fillRR(g, x, y, w, h, 3, lit ? '#ffd873' : '#2c3e55');
  if (lit) glow(g, x + w / 2, y + h / 2, w * 1.1, 'rgba(255,205,100,0.4)');
  line(g, x + w / 2, y, x + w / 2, y + h, '#4a3226', 2.5);
  line(g, x, y + h / 2, x + w, y + h / 2, '#4a3226', 2.5);
}

// ---------------------------------------------------------------- harbor
function paintHarbor(g, diff) {
  vGrad(g, 0, 0, 600, 350, [[0, '#2b2a5e'], [0.45, '#7a4a7e'], [0.78, '#e07a5f'], [1, '#f2b880']]);
  sparkles(g, 46, 8, 8, 584, 150, 'rgba(255,255,255,0.8)', 11);
  // moon — crescent on the left, full on the right
  glow(g, 80, 74, 74, 'rgba(255,240,190,0.45)');
  circle(g, 80, 74, 30, '#fdf3c9');
  if (!diff('moon')) circle(g, 94, 64, 26, '#3a3168');
  else { circle(g, 70, 66, 5, '#e8d9a0'); circle(g, 88, 84, 4, '#e8d9a0'); circle(g, 92, 60, 3, '#e8d9a0'); }
  cloud(g, 215, 82, 52, 'rgba(255,214,196,0.92)', 'rgba(190,120,150,0.55)');
  cloud(g, 415, 58, 44, 'rgba(255,205,190,0.9)', 'rgba(180,110,145,0.5)');
  if (!diff('cloud')) cloud(g, 508, 138, 40, 'rgba(255,220,200,0.92)', 'rgba(190,125,150,0.5)');
  bird(g, 300, 128, 15, '#33284f');
  bird(g, 352, 104, 12, '#33284f');
  if (diff('gull')) bird(g, 262, 168, 14, '#33284f'); // an extra gull joins on the right
  // far hills
  poly(g, [[0, 322], [90, 268], [190, 306], [300, 262], [420, 308], [520, 272], [600, 312], [600, 356], [0, 356]], '#4a3a6e');
  poly(g, [[0, 344], [140, 306], [300, 338], [460, 304], [600, 340], [600, 368], [0, 368]], '#3a2f5c');
  // lantern string from the rooftops toward the lighthouse
  g.strokeStyle = 'rgba(40,26,50,0.85)';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(28, 196);
  g.quadraticCurveTo(300, 262, 512, 178);
  g.stroke();
  const stringCols = ['#ff9d5c', '#ff6b81', '#ffd166', '#ff9d5c', '#ff6b81', '#ffd166', '#ff9d5c'];
  for (let i = 0; i < 7; i++) {
    const t = 0.08 + i * 0.14;
    const x = (1 - t) * (1 - t) * 28 + 2 * (1 - t) * t * 300 + t * t * 512;
    const y = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * 262 + t * t * 178;
    const col = i === 3 && diff('lantern') ? '#4ecdc4' : stringCols[i];
    line(g, x, y, x, y + 10, '#2c1e38', 2);
    lantern(g, x, y + 24, 13, col);
  }
  // shore houses, left
  const houses = [
    { x: 18, y: 252, w: 86, h: 98, wall: '#8a5a72', roof: '#4a2f4a' },
    { x: 108, y: 232, w: 96, h: 118, wall: '#a06a5e', roof: '#54304a' },
    { x: 202, y: 264, w: 74, h: 86, wall: '#7a5a80', roof: '#422a4e' },
  ];
  for (const hs of houses) {
    fillRR(g, hs.x, hs.y, hs.w, hs.h, 4, hs.wall);
    poly(g, [[hs.x - 8, hs.y + 4], [hs.x + hs.w / 2, hs.y - 34], [hs.x + hs.w + 8, hs.y + 4]], hs.roof);
    fillRR(g, hs.x + hs.w / 2 - 11, hs.y + hs.h - 42, 22, 42, 8, '#3d2733');
    circle(g, hs.x + hs.w / 2 + 6, hs.y + hs.h - 21, 2.6, '#ffd873');
  }
  windowPane(g, 40, 282, 22, 26, true);
  windowPane(g, 128, 262, 24, 28, !(diff('window'))); // this window goes dark on the right
  windowPane(g, 166, 262, 24, 28, true);
  windowPane(g, 224, 290, 20, 24, true);
  // lighthouse on its rock, right
  poly(g, [[452, 356], [492, 308], [548, 300], [592, 356]], '#33305a');
  poly(g, [[486, 356], [520, 316], [560, 356]], '#403c6e');
  const stripe = diff('lighthouse') ? '#2a9d8f' : '#e4572e';
  poly(g, [[508, 312], [514, 196], [540, 196], [546, 312]], '#f4ead8');
  poly(g, [[511, 278], [513, 244], [541, 244], [543, 278]], stripe);
  poly(g, [[513, 224], [514, 202], [540, 202], [541, 224]], stripe);
  fillRR(g, 518, 286, 18, 26, 7, '#3d2733');
  fillRR(g, 510, 176, 34, 22, 4, '#33305a');
  circle(g, 527, 187, 8, '#ffe9a3');
  glow(g, 527, 187, 46, 'rgba(255,225,140,0.55)');
  poly(g, [[504, 178], [527, 156], [550, 178]], '#e4572e');
  poly(g, [[519, 187], [392, 150], [392, 224]], 'rgba(255,233,163,0.20)');
  // sea
  vGrad(g, 0, 350, 600, 210, [[0, '#e8906f'], [0.18, '#7a5a8e'], [0.55, '#2e4a7a'], [1, '#1d3358']]);
  ellipse(g, 527, 392, 34, 7, 'rgba(255,220,150,0.35)');
  ellipse(g, 527, 428, 24, 5, 'rgba(255,220,150,0.25)');
  ellipse(g, 150, 378, 90, 6, 'rgba(255,190,140,0.28)');
  for (let i = 0; i < 42; i++) {
    const wx = 14 + seeded(300 + i * 3) * 572;
    const wy = 366 + seeded(301 + i * 3) * 178;
    const wl = 12 + seeded(302 + i * 3) * 30;
    line(g, wx, wy, wx + wl, wy, 'rgba(190,220,255,0.35)', 2.5);
  }
  // big sailboat, centre
  line(g, 268, 300, 268, 428, '#4a3226', 5);
  poly(g, [[274, 312], [274, 414], [332, 414]], '#fdf6e3');
  poly(g, [[262, 326], [262, 414], [216, 414]], '#f6d8a8');
  poly(g, [[274, 340], [274, 414], [306, 414]], 'rgba(228,122,95,0.55)');
  if (!diff('flag')) poly(g, [[268, 300], [296, 308], [268, 318]], '#e4572e'); // pennant gone on the right
  poly(g, [[204, 428], [344, 428], [318, 462], [230, 462]], '#7a3b2e');
  fillRR(g, 204, 420, 140, 12, 5, '#96503c');
  circle(g, 252, 444, 6, '#ffd873'); circle(g, 282, 444, 6, '#ffd873'); circle(g, 312, 444, 6, '#ffd873');
  ellipse(g, 274, 472, 76, 8, 'rgba(255,255,255,0.20)');
  // little fishing boat, right
  line(g, 438, 392, 438, 472, '#4a3226', 4);
  poly(g, [[444, 402], [444, 466], [486, 466]], '#bfe3dd');
  poly(g, [[396, 472], [492, 472], [472, 498], [414, 498]], '#2a6f6a');
  lantern(g, 438, 384, 10, '#ffd166');
  ellipse(g, 444, 506, 52, 6, 'rgba(255,255,255,0.18)');
  // dock with crates and barrels, bottom left
  for (let i = 0; i < 5; i++) fillRR(g, 8 + i * 4, 492 + i * 13, 196 - i * 8, 10, 3, i % 2 ? '#6e4a33' : '#7d563c');
  fillRR(g, 34, 452, 42, 40, 4, '#a9764f');
  line(g, 34, 452, 76, 492, '#7d563c', 4); line(g, 76, 452, 34, 492, '#7d563c', 4);
  fillRR(g, 82, 464, 34, 28, 4, '#96683f');
  const barrel = (x, y, col) => {
    fillRR(g, x, y, 30, 40, 9, col);
    line(g, x + 2, y + 11, x + 28, y + 11, 'rgba(60,35,20,0.55)', 3.5);
    line(g, x + 2, y + 29, x + 28, y + 29, 'rgba(60,35,20,0.55)', 3.5);
  };
  barrel(126, 452, '#8a5a3b');
  if (diff('barrel')) barrel(160, 452, '#8a5a3b'); // a second barrel appears on the right
  // leaping fish — only on the left
  if (!diff('fish')) {
    g.strokeStyle = '#bfe3dd';
    g.lineWidth = 3;
    g.beginPath(); g.arc(372, 516, 30, Math.PI * 1.08, Math.PI * 1.72); g.stroke();
    ellipse(g, 372, 486, 21, 10, '#7fd1c0', -0.5);
    poly(g, [[390, 474], [406, 462], [404, 484]], '#5fb3a1');
    circle(g, 360, 482, 3, '#173a4a');
    ellipse(g, 344, 518, 16, 4, 'rgba(255,255,255,0.5)');
    ellipse(g, 402, 518, 14, 4, 'rgba(255,255,255,0.5)');
  }
}

// ---------------------------------------------------------- lantern festival
function firework(g, x, y, r, color, core) {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    line(g, x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, x + Math.cos(a) * r, y + Math.sin(a) * r, color, 3.5);
    circle(g, x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08, 3.4, core);
  }
  circle(g, x, y, 5, core);
  glow(g, x, y, r * 1.25, 'rgba(255,200,160,0.20)');
}

function paintFestival(g, diff) {
  vGrad(g, 0, 0, 600, 560, [[0, '#191738'], [0.5, '#33255c'], [1, '#4a2a5e']]);
  sparkles(g, 60, 6, 6, 588, 210, 'rgba(255,255,255,0.85)', 77);
  glow(g, 522, 66, 58, 'rgba(255,240,190,0.4)');
  circle(g, 522, 66, 24, '#fdf3c9');
  circle(g, 534, 58, 20, '#211c44');
  firework(g, 112, 96, 52, diff('firework') ? '#ffd166' : '#ff6b9d', '#fff3d6');
  firework(g, 392, 74, 36, '#4ecdc4', '#eafffb');
  firework(g, 268, 52, 26, '#b388ff', '#f3eaff');
  // street buildings, both sides
  const block = (x, y, w, h, wall, roof) => {
    fillRR(g, x, y, w, h, 5, wall);
    poly(g, [[x - 10, y + 6], [x + w / 2, y - 30], [x + w + 10, y + 6]], roof);
    poly(g, [[x - 10, y + 6], [x + w + 10, y + 6], [x + w - 4, y + 20], [x + 4, y + 20]], 'rgba(0,0,0,0.18)');
  };
  block(6, 196, 128, 220, '#5e3a5e', '#2e2148');
  block(118, 246, 96, 170, '#6e4453', '#36244e');
  block(466, 190, 128, 226, '#54406e', '#2a2046');
  block(392, 252, 88, 164, '#63455a', '#33234c');
  windowPane(g, 30, 238, 24, 30, true);
  windowPane(g, 76, 238, 24, 30, true);
  windowPane(g, 30, 300, 24, 30, false);
  windowPane(g, 142, 286, 22, 27, true);
  windowPane(g, 492, 232, 24, 30, true);
  windowPane(g, 540, 232, 24, 30, !diff('window')); // upper-right window goes dark
  windowPane(g, 540, 296, 24, 30, true);
  windowPane(g, 416, 292, 22, 27, true);
  // street
  poly(g, [[196, 416], [404, 416], [560, 560], [40, 560]], '#3a2c58');
  poly(g, [[282, 416], [318, 416], [356, 560], [244, 560]], 'rgba(255,205,140,0.16)');
  for (let i = 0; i < 26; i++) {
    const sx = 90 + seeded(500 + i * 3) * 420;
    const sy = 436 + seeded(501 + i * 3) * 112;
    ellipse(g, sx, sy, 14 + seeded(502 + i * 3) * 16, 3.5, 'rgba(255,220,170,0.14)');
  }
  // three swags of lanterns across the street
  const swag = (y, sag, n, r, skipIndex = -1) => {
    g.strokeStyle = 'rgba(20,14,38,0.9)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(20, y);
    g.quadraticCurveTo(300, y + sag * 2, 580, y);
    g.stroke();
    const cols = ['#ff6b6b', '#ffd166', '#ff9d5c', '#ff6b9d', '#ffd166', '#ff6b6b', '#ff9d5c'];
    for (let i = 0; i < n; i++) {
      if (i === skipIndex) continue;
      const t = (i + 0.5) / n;
      const x = (1 - t) * (1 - t) * 20 + 2 * (1 - t) * t * 300 + t * t * 580;
      const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
      line(g, x, yy, x, yy + 9, '#1c1436', 2);
      lantern(g, x, yy + 9 + r, r, cols[i % cols.length]);
    }
  };
  swag(150, 34, 7, 17, diff('lantern') ? 3 : -1); // the middle lantern is missing on the right
  swag(232, 26, 6, 13);
  // bunting under the second swag — one flag changes colour
  for (let i = 0; i < 9; i++) {
    const x = 120 + i * 45;
    const y = 292 + Math.sin((i / 8) * Math.PI) * 16;
    const cols = ['#ff6b6b', '#ffd166', '#4ecdc4', '#ff6b9d'];
    poly(g, [[x, y], [x + 26, y + 3], [x + 13, y + 26]], i === 4 && diff('bunting') ? '#b388ff' : cols[i % 4]);
  }
  // hanging shop sign, left — moon emblem becomes a star
  line(g, 92, 196, 92, 222, '#1c1436', 3);
  fillRR(g, 62, 222, 60, 76, 8, '#8a2f3b');
  fillRR(g, 68, 228, 48, 64, 6, '#a83a47');
  if (diff('sign')) star(g, 92, 260, 19, '#ffd166');
  else { circle(g, 92, 260, 16, '#ffd166'); circle(g, 100, 254, 13, '#a83a47'); }
  // market stalls
  const stall = (x, y, w, awningA, awningB) => {
    fillRR(g, x, y + 58, w, 74, 5, '#6e4a33');
    fillRR(g, x - 6, y + 50, w + 12, 14, 5, '#8a5f3f');
    for (let i = 0; i < 6; i++) {
      poly(g, [[x - 12 + i * ((w + 24) / 6), y + 34], [x - 12 + (i + 1) * ((w + 24) / 6), y + 34],
        [x - 4 + (i + 1) * ((w + 8) / 6), y], [x - 4 + i * ((w + 8) / 6), y]], i % 2 ? awningB : awningA);
    }
    line(g, x + 4, y + 34, x + 4, y + 58, '#4a3226', 5);
    line(g, x + w - 4, y + 34, x + w - 4, y + 58, '#4a3226', 5);
  };
  stall(28, 372, 168, diff('awning') ? '#3a7bd5' : '#d64550', '#fdf0dc');
  stall(404, 372, 168, '#2a9d8f', '#fdf0dc');
  // steamer baskets on the left stall — three high, or two
  const baskets = diff('steamer') ? 2 : 3;
  for (let i = 0; i < baskets; i++) {
    fillRR(g, 52, 466 - i * 17, 56, 16, 6, i % 2 ? '#c99a63' : '#dbb078');
    line(g, 54, 466 - i * 17 + 8, 106, 466 - i * 17 + 8, 'rgba(120,80,40,0.5)', 2.5);
  }
  ellipse(g, 80, 466 - baskets * 17 - 2, 30, 7, '#e8c48d');
  g.strokeStyle = 'rgba(255,255,255,0.65)';
  g.lineWidth = 3;
  g.lineCap = 'round';
  for (const sx of [66, 84, 98]) {
    g.beginPath();
    g.moveTo(sx, 466 - baskets * 17 - 12);
    g.quadraticCurveTo(sx - 5, 466 - baskets * 17 - 20, sx + 2, 466 - baskets * 17 - 28);
    g.stroke();
  }
  // jars and lanterns for sale on the right stall
  lantern(g, 440, 446, 15, '#ff6b6b');
  lantern(g, 482, 452, 12, '#ffd166');
  fillRR(g, 516, 436, 26, 34, 8, '#4ecdc4');
  fillRR(g, 520, 428, 18, 10, 4, '#2a7f78');
  // cat asleep on the right stall awning — gone on the right picture
  if (!diff('cat')) {
    ellipse(g, 492, 366, 30, 13, '#2c2440');
    circle(g, 518, 358, 12, '#2c2440');
    poly(g, [[510, 350], [512, 338], [518, 348]], '#2c2440');
    poly(g, [[520, 348], [526, 338], [528, 350]], '#2c2440');
    g.strokeStyle = '#2c2440';
    g.lineWidth = 6;
    g.beginPath(); g.arc(464, 360, 13, Math.PI * 0.4, Math.PI * 1.5); g.stroke();
    line(g, 512, 360, 518, 360, '#ffd9a0', 2);
  }
  // child with a balloon, centre street
  circle(g, 352, 470, 13, '#f2c49b');
  poly(g, [[338, 482], [366, 482], [372, 528], [332, 528]], '#e4572e');
  line(g, 364, 492, 388, 470, '#f2c49b', 6);
  line(g, 388, 470, 396, 402, 'rgba(255,255,255,0.7)', 1.8);
  ellipse(g, 398, 376, 21, 26, diff('balloon') ? '#4ecdc4' : '#ff5d73');
  ellipse(g, 390, 366, 6, 10, 'rgba(255,255,255,0.55)', -0.4);
  poly(g, [[394, 402], [402, 402], [398, 410]], diff('balloon') ? '#2a7f78' : '#c73e54');
  // crowd silhouettes along the bottom
  const crowd = [[70, 548, 26], [150, 556, 30], [238, 550, 24], [452, 554, 29], [532, 548, 25]];
  for (const [cx, cy, r] of crowd) {
    circle(g, cx, cy - r, r * 0.52, '#241b3d');
    ellipse(g, cx, cy + 8, r, r * 0.85, '#241b3d');
  }
  lantern(g, 196, 516, 12, '#ffd166');
  lantern(g, 414, 520, 12, '#ff6b9d');
}

// ------------------------------------------------------------- moonlit garden
function flower(g, x, y, s, petal, core = '#ffd166') {
  line(g, x, y, x, y + s * 1.7, '#3e7d4e', 3);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(g, x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.52, petal);
  }
  circle(g, x, y, s * 0.42, core);
}

function paintGarden(g, diff) {
  vGrad(g, 0, 0, 600, 360, [[0, '#8ec9e8'], [0.6, '#cdeeda'], [1, '#fdf3c9']]);
  // sun — rays on the left, plain and sleepy on the right
  glow(g, 508, 80, 86, 'rgba(255,225,140,0.55)');
  if (!diff('sun')) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      line(g, 508 + Math.cos(a) * 44, 80 + Math.sin(a) * 44, 508 + Math.cos(a) * 62, 80 + Math.sin(a) * 62, '#f4b942', 6);
    }
  }
  circle(g, 508, 80, 38, '#ffd95e');
  circle(g, 508, 80, 38, 'rgba(244,185,66,0.0)');
  if (diff('sun')) {
    line(g, 490, 76, 500, 76, '#a86e14', 3.5);
    line(g, 516, 76, 526, 76, '#a86e14', 3.5);
    ellipse(g, 508, 94, 6, 8, '#a86e14');
  } else {
    circle(g, 495, 74, 3.6, '#a86e14');
    circle(g, 521, 74, 3.6, '#a86e14');
    g.strokeStyle = '#a86e14';
    g.lineWidth = 3.5;
    g.beginPath(); g.arc(508, 84, 12, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    circle(g, 486, 88, 6, 'rgba(255,150,120,0.65)');
    circle(g, 530, 88, 6, 'rgba(255,150,120,0.65)');
  }
  cloud(g, 140, 70, 54, 'rgba(255,255,255,0.95)', 'rgba(180,210,225,0.7)');
  cloud(g, 330, 52, 42, 'rgba(255,255,255,0.92)', 'rgba(180,210,225,0.65)');
  bird(g, 250, 118, 13, '#4a6a8a');
  bird(g, 300, 96, 10, '#4a6a8a');
  // rolling hills and lawn
  poly(g, [[0, 330], [150, 282], [330, 322], [480, 286], [600, 326], [600, 380], [0, 380]], '#8fce7a');
  vGrad(g, 0, 356, 600, 204, [[0, '#7cc46a'], [1, '#4e9a52']]);
  ellipse(g, 300, 540, 330, 46, 'rgba(255,255,220,0.16)');
  // picket fence
  for (let i = 0; i < 15; i++) {
    const x = 238 + i * 25;
    const y = 322 - Math.sin(i * 0.7) * 3;
    poly(g, [[x, y + 46], [x, y + 8], [x + 7, y], [x + 14, y + 8], [x + 14, y + 46]], '#f6ead2');
  }
  fillRR(g, 234, 336, 372, 7, 3, '#e8d9ba');
  fillRR(g, 234, 354, 372, 7, 3, '#e8d9ba');
  // big apple tree, left
  poly(g, [[104, 430], [122, 300], [140, 430]], '#7a4a2e');
  line(g, 124, 330, 76, 268, '#7a4a2e', 13);
  line(g, 126, 318, 182, 262, '#7a4a2e', 12);
  const canopy = [[70, 238, 56], [128, 196, 66], [192, 240, 54], [100, 282, 48], [164, 286, 46], [130, 248, 58]];
  for (const [cx, cy, r] of canopy) circle(g, cx, cy, r, '#4e9a52');
  for (const [cx, cy, r] of canopy) circle(g, cx - r * 0.25, cy - r * 0.3, r * 0.62, '#63b45e');
  const apples = [[74, 226], [112, 186], [168, 214], [196, 262], [92, 282], [148, 300], [128, 244]];
  for (const [ax, ay] of apples) {
    circle(g, ax, ay, 9, '#e64545');
    ellipse(g, ax + 5, ay - 9, 6, 3.4, '#7cc46a', -0.6);
    circle(g, ax - 3, ay - 3, 2.6, 'rgba(255,255,255,0.7)');
  }
  // one golden apple among the red — red like the rest on the right picture
  circle(g, 158, 166, 11, diff('apple') ? '#e64545' : '#ffc93c');
  ellipse(g, 164, 155, 7, 4, '#7cc46a', -0.6);
  if (!diff('apple')) glow(g, 158, 166, 30, 'rgba(255,215,90,0.5)');
  // swing hanging from the branch
  line(g, 196, 268, 196, 356, '#8a6a45', 3);
  line(g, 228, 282, 228, 356, '#8a6a45', 3);
  fillRR(g, 186, 356, 54, 9, 4, '#a9764f');
  // birdhouse on a pole — roof changes colour
  fillRR(g, 424, 268, 9, 118, 4, '#8a6a45');
  fillRR(g, 398, 214, 62, 58, 6, '#f2c49b');
  poly(g, [[390, 218], [429, 182], [468, 218]], diff('birdhouse') ? '#7b5ea7' : '#d64550');
  circle(g, 429, 240, 13, '#4a3226');
  circle(g, 429, 240, 13, 'rgba(0,0,0,0)');
  line(g, 416, 262, 442, 262, '#8a6a45', 5);
  circle(g, 429, 234, 7, '#4ecdc4');
  poly(g, [[435, 234], [444, 237], [435, 240]], '#f4b942');
  // butterfly — orange wings become blue
  const wing = diff('butterfly') ? '#5b8def' : '#ff9d5c';
  const wingEdge = diff('butterfly') ? '#3a63b8' : '#e4572e';
  ellipse(g, 284, 228, 22, 15, wing, -0.6);
  ellipse(g, 322, 228, 22, 15, wing, 0.6);
  ellipse(g, 288, 250, 16, 11, wingEdge, 0.5);
  ellipse(g, 318, 250, 16, 11, wingEdge, -0.5);
  circle(g, 284, 226, 4.5, '#fff3d6'); circle(g, 322, 226, 4.5, '#fff3d6');
  ellipse(g, 303, 240, 5, 17, '#4a3226');
  line(g, 303, 224, 292, 210, '#4a3226', 2.5);
  line(g, 303, 224, 314, 210, '#4a3226', 2.5);
  circle(g, 292, 209, 3.4, '#4a3226'); circle(g, 314, 209, 3.4, '#4a3226');
  // tea table and bench, centre
  fillRR(g, 252, 428, 118, 12, 5, '#8a5f3f');
  fillRR(g, 262, 440, 10, 34, 4, '#6e4a33');
  fillRR(g, 350, 440, 10, 34, 4, '#6e4a33');
  fillRR(g, 252, 398, 118, 34, 6, '#fdf6e3');
  poly(g, [[252, 432], [370, 432], [356, 446], [266, 446]], '#f6d8a8');
  // teapot
  ellipse(g, 292, 388, 24, 17, '#e4572e');
  poly(g, [[314, 384], [334, 374], [316, 396]], '#e4572e');
  g.strokeStyle = '#c73e54';
  g.lineWidth = 5;
  g.beginPath(); g.arc(266, 388, 11, Math.PI * 0.55, Math.PI * 1.5); g.stroke();
  circle(g, 292, 370, 6, '#c73e54');
  // cups — a second cup appears on the right
  const cup = (x) => {
    fillRR(g, x, 392, 20, 13, 4, '#4ecdc4');
    ellipse(g, x + 10, 392, 10, 3.4, '#8a5a3b');
    ellipse(g, x + 10, 408, 13, 3, '#d9e8e2');
  };
  cup(322);
  if (diff('teacup')) cup(262);
  // watering can by the flower bed — recoloured on the right
  const canCol = diff('watering-can') ? '#e64545' : '#2a9d8f';
  fillRR(g, 196, 486, 44, 34, 8, canCol);
  poly(g, [[198, 492], [168, 470], [176, 462], [204, 482]], canCol);
  circle(g, 172, 466, 8, canCol);
  g.strokeStyle = canCol;
  g.lineWidth = 6;
  g.beginPath(); g.arc(218, 486, 16, Math.PI, Math.PI * 2); g.stroke();
  // flower beds
  ellipse(g, 116, 522, 118, 30, '#5d8a4a');
  const bedCols = ['#ff6b9d', '#ff8fab', '#e64545', '#ff6b9d', '#ffb3c6'];
  for (let i = 0; i < 9; i++) {
    const fx = 34 + i * 21;
    const fy = 500 + (i % 3) * 13;
    // the middle patch of the bed blooms yellow instead of pink
    const col = i >= 3 && i <= 5 && diff('flowers') ? '#ffd93c' : bedCols[i % bedCols.length];
    flower(g, fx, fy, 10, col, i >= 3 && i <= 5 && diff('flowers') ? '#e4572e' : '#ffd166');
  }
  ellipse(g, 520, 530, 86, 24, '#5d8a4a');
  for (let i = 0; i < 6; i++) flower(g, 462 + i * 22, 514 + (i % 2) * 14, 9, ['#b388ff', '#ff9d5c', '#ff6b9d'][i % 3]);
  // pond with ducks, bottom right
  ellipse(g, 452, 466, 108, 40, '#7ec8e3');
  ellipse(g, 452, 462, 96, 33, '#a5dcf2');
  for (let i = 0; i < 8; i++) {
    const wx = 380 + seeded(900 + i * 3) * 140;
    const wy = 446 + seeded(901 + i * 3) * 36;
    line(g, wx, wy, wx + 18, wy, 'rgba(255,255,255,0.65)', 2.5);
  }
  const duck = (x, y, s) => {
    ellipse(g, x, y, 24 * s, 14 * s, '#fdf6e3');
    poly(g, [[x - 22 * s, y - 4 * s], [x - 34 * s, y - 14 * s], [x - 16 * s, y + 4 * s]], '#f2e3c2');
    circle(g, x + 20 * s, y - 13 * s, 10 * s, '#fdf6e3');
    poly(g, [[x + 28 * s, y - 14 * s], [x + 40 * s, y - 10 * s], [x + 28 * s, y - 7 * s]], '#f4b942');
    circle(g, x + 22 * s, y - 15 * s, 2.2 * s, '#333');
    ellipse(g, x - 2 * s, y - 2 * s, 13 * s, 7 * s, '#f2e3c2', -0.25);
  };
  duck(424, 462, 1);
  duck(492, 482, 0.78);
  if (diff('duckling')) duck(462, 440, 0.52); // a duckling joins on the right
  // mushrooms by the fence — gone on the right
  if (!diff('mushrooms')) {
    for (const [mx, my, s] of [[548, 404, 1], [574, 414, 0.72], [528, 416, 0.6]]) {
      fillRR(g, mx - 5 * s, my, 10 * s, 16 * s, 4, '#fdf0dc');
      g.fillStyle = '#e64545';
      g.beginPath();
      g.arc(mx, my + 2, 15 * s, Math.PI, 0);
      g.closePath();
      g.fill();
      circle(g, mx - 6 * s, my - 7 * s, 2.8 * s, '#fff');
      circle(g, mx + 5 * s, my - 10 * s, 2.2 * s, '#fff');
    }
  }
  // scattered lawn flowers and grass tufts (identical on both pictures)
  for (let i = 0; i < 22; i++) {
    const gx = 16 + seeded(1200 + i * 3) * 568;
    const gy = 392 + seeded(1201 + i * 3) * 150;
    if (gy > 428 && gx > 340 && gx < 566) continue; // keep the pond clear
    line(g, gx, gy, gx - 4, gy - 10, '#3e7d4e', 2.5);
    line(g, gx + 5, gy, gx + 8, gy - 11, '#3e7d4e', 2.5);
    if (i % 4 === 0) circle(g, gx + 2, gy - 12, 3.2, '#fff3d6');
  }
  text(g, '', 0, 0, 1, 'rgba(0,0,0,0)');
}

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Lantern Harbor',
    subtitle: 'Dusk over the little port',
    paint: paintHarbor,
    accent: '#ffb26b',
    differences: [
      { id: 'moon', x: 80, y: 74, r: 44, label: 'the moon is full' },
      { id: 'cloud', x: 508, y: 138, r: 52, label: 'a cloud has drifted away' },
      { id: 'gull', x: 262, y: 168, r: 36, label: 'an extra gull' },
      { id: 'lantern', x: 300, y: 243, r: 38, label: 'one lantern turned teal' },
      { id: 'window', x: 140, y: 276, r: 38, label: 'a window went dark' },
      { id: 'lighthouse', x: 527, y: 258, r: 52, label: 'the lighthouse stripes changed' },
      { id: 'flag', x: 282, y: 309, r: 38, label: 'the pennant is missing' },
      { id: 'barrel', x: 175, y: 472, r: 40, label: 'a second barrel' },
      { id: 'fish', x: 372, y: 496, r: 48, label: 'the leaping fish is gone' },
    ],
  },
  {
    id: 'festival',
    name: 'Lantern Festival',
    subtitle: 'Night-market fireworks',
    paint: paintFestival,
    accent: '#ff8fab',
    differences: [
      { id: 'firework', x: 112, y: 96, r: 62, label: 'the firework turned gold' },
      { id: 'lantern', x: 300, y: 205, r: 44, label: 'the middle lantern is missing' },
      { id: 'window', x: 552, y: 247, r: 38, label: 'a window went dark' },
      { id: 'sign', x: 92, y: 260, r: 46, label: 'the sign shows a star' },
      { id: 'bunting', x: 313, y: 318, r: 38, label: 'one bunting flag changed' },
      { id: 'cat', x: 492, y: 360, r: 48, label: 'the cat has wandered off' },
      { id: 'balloon', x: 398, y: 376, r: 42, label: 'the balloon turned teal' },
      { id: 'awning', x: 112, y: 390, r: 62, label: 'the stall awning is blue' },
      { id: 'steamer', x: 80, y: 448, r: 46, label: 'one steamer basket fewer' },
    ],
  },
  {
    id: 'garden',
    name: 'Morning Garden',
    subtitle: 'Tea, ducks, a golden apple',
    paint: paintGarden,
    accent: '#8fce7a',
    differences: [
      { id: 'sun', x: 508, y: 80, r: 66, label: 'the sun lost its rays' },
      { id: 'apple', x: 158, y: 166, r: 38, label: 'the golden apple is red' },
      { id: 'birdhouse', x: 429, y: 200, r: 46, label: 'the birdhouse roof is purple' },
      { id: 'butterfly', x: 303, y: 238, r: 50, label: 'the butterfly turned blue' },
      { id: 'teacup', x: 272, y: 398, r: 38, label: 'a second teacup' },
      { id: 'mushrooms', x: 552, y: 404, r: 46, label: 'the mushrooms are gone' },
      { id: 'duckling', x: 462, y: 440, r: 40, label: 'a duckling joined the pond' },
      { id: 'watering-can', x: 206, y: 496, r: 48, label: 'the watering can is red' },
      { id: 'flowers', x: 116, y: 510, r: 52, label: 'the middle flowers are yellow' },
    ],
  },
];
