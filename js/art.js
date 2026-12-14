import { HAIR_COLORS, SKINS, OUTFITS } from './save.js';

export const C = {
  night: '#0b1230', navy: '#16224a', grass: '#16301f', grass2: '#1c3a26', grass3: '#244a32', dark: '#0e2418',
  fire: '#ff6a1a', fireHi: '#ffd04a', glow: '#ff9a2e', wood: '#6b4423', wood2: '#8a5a2e', cloth: '#3a2f55', cloth2: '#2c2342',
  white: '#f4f1e8', ink: '#0b0f22', gold: '#ffd04a', red: '#d8392b', clay: '#ff7a1a', clayHi: '#ffb066',
};

export function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function text(ctx, str, x, y, { size = 8, color = C.white, align = 'left', shadow = true } = {}) {
  ctx.font = `${size}px "Press Start 2P", "Courier New", monospace`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  if (shadow) { ctx.fillStyle = C.ink; ctx.fillText(str, Math.round(x) + 1, Math.round(y) + 1); }
  ctx.fillStyle = color; ctx.fillText(str, Math.round(x), Math.round(y));
}

export function button(ctx, label, x, y, w, h, { hot = false, color = '#2a3a63', hotColor = '#d85a30', size = 8 } = {}) {
  rect(ctx, C.ink, x - 1, y - 1, w + 2, h + 2);
  rect(ctx, hot ? hotColor : color, x, y, w, h);
  rect(ctx, 'rgba(255,255,255,0.18)', x, y, w, 2);
  text(ctx, label, x + w / 2, y + h / 2 + size / 2 - 1, { size, align: 'center' });
}

export function inRect(px, py, x, y, w, h) { return px >= x && px <= x + w && py >= y && py <= y + h; }

export function drawFire(ctx, x, y, t, scale = 1) {
  const f = Math.sin(t * 9) * 1.2;
  rect(ctx, C.wood, x - 9 * scale, y, 18 * scale, 4 * scale);
  rect(ctx, C.wood2, x - 7 * scale, y - 1 * scale, 14 * scale, 2 * scale);
  ctx.fillStyle = C.fire;
  ctx.beginPath(); ctx.moveTo(x - 7 * scale, y); ctx.lineTo(x, y - (16 + f) * scale); ctx.lineTo(x + 7 * scale, y); ctx.fill();
  ctx.fillStyle = C.fireHi;
  ctx.beginPath(); ctx.moveTo(x - 3.5 * scale, y); ctx.lineTo(x, y - (9 + f * 0.6) * scale); ctx.lineTo(x + 3.5 * scale, y); ctx.fill();
}

export function drawTent(ctx, x, y, s = 1) {
  ctx.fillStyle = C.cloth; ctx.beginPath(); ctx.moveTo(x - 14 * s, y); ctx.lineTo(x, y - 22 * s); ctx.lineTo(x + 14 * s, y); ctx.fill();
  ctx.fillStyle = C.cloth2; ctx.beginPath(); ctx.moveTo(x, y - 22 * s); ctx.lineTo(x + 14 * s, y); ctx.lineTo(x + 4 * s, y); ctx.fill();
  rect(ctx, C.ink, x - 3 * s, y - 9 * s, 6 * s, 9 * s);
}

export function drawTree(ctx, x, y, s = 1) {
  rect(ctx, 'rgba(0,0,0,0.25)', x - 10 * s, y - 2 * s, 20 * s, 5 * s);
  rect(ctx, C.wood, x - 2 * s, y - 4 * s, 4 * s, 6 * s);
  ctx.fillStyle = '#0d2a1b'; ctx.beginPath(); ctx.moveTo(x - 11 * s, y - 4 * s); ctx.lineTo(x, y - 26 * s); ctx.lineTo(x + 11 * s, y - 4 * s); ctx.fill();
  ctx.fillStyle = '#14402a'; ctx.beginPath(); ctx.moveTo(x - 8 * s, y - 14 * s); ctx.lineTo(x, y - 34 * s); ctx.lineTo(x + 8 * s, y - 14 * s); ctx.fill();
}

export function drawClay(ctx, x, y, h, t) {
  rect(ctx, 'rgba(0,0,0,0.3)', x - 5, y - 1, 10, 3);          // ground shadow
  const sy = y - h;
  const wob = Math.sin(t * 22) > 0 ? 1 : 0;
  rect(ctx, C.clay, x - 6, sy - 2 + wob, 12, 4 - wob);
  rect(ctx, C.clayHi, x - 4, sy - 2 + wob, 8, 1);
  rect(ctx, '#a3430c', x - 5, sy + 1, 10, 1);
}

/** Chibi camper. dir: 'down' | 'up'. */
export function drawChibi(ctx, x, y, p, { dir = 'down', walk = 0, scale = 1 } = {}) {
  const s = scale;
  const skin = SKINS[p.skin], hair = HAIR_COLORS[p.hairColor], out = OUTFITS[p.outfit];
  const R = (c, ox, oy, w, h) => rect(ctx, c, x + ox * s, y + oy * s, w * s, h * s);
  const step = walk ? (Math.floor(walk * 8) % 2) : 0;
  R('rgba(0,0,0,0.3)', -6, -1, 12, 3);                                   // shadow
  R('#2a2438', -4, -4 + (step ? 0 : 1), 3, 4);                           // legs
  R('#2a2438', 1, -4 + (step ? 1 : 0), 3, 4);
  R(out, -5, -11, 10, 8);                                                // body
  R('rgba(255,255,255,0.18)', -5, -11, 10, 2);
  R(skin, -6, -9, 2, 3); R(skin, 4, -9, 2, 3);                           // hands
  R(skin, -7, -21, 14, 11);                                              // head
  if (dir === 'down') {
    R(C.ink, -4, -16, 2, 3); R(C.ink, 2, -16, 2, 3);                     // eyes
    R('#ffffff', -4, -16, 1, 1); R('#ffffff', 2, -16, 1, 1);
    R('rgba(255,120,120,0.5)', -6, -13, 2, 1); R('rgba(255,120,120,0.5)', 4, -13, 2, 1);
  }
  const hairTop = dir === 'up' ? -12 : -22;
  if (p.hair === 0) { R(hair, -8, -23, 16, 4); R(hair, -8, -23, 3, 9); R(hair, 5, -23, 3, 9); if (dir === 'up') R(hair, -8, -23, 16, 12); }
  if (p.hair === 1) { R(hair, -8, -22, 16, 3); R(hair, -7, -26, 3, 4); R(hair, -2, -27, 3, 5); R(hair, 3, -26, 3, 4); R(hair, -8, -22, 2, 7); R(hair, 6, -22, 2, 7); if (dir === 'up') R(hair, -8, -22, 16, 11); }
  if (p.hair === 2) { R(hair, -8, -23, 16, 4); R(hair, -9, -23, 3, 17); R(hair, 6, -23, 3, 17); if (dir === 'up') R(hair, -9, -23, 18, 17); }
  void hairTop;
  if (p.hat === 1) { R('#c8402a', -8, -24, 16, 4); R('#c8402a', -8, -21, 12, 2); R('#8f2a1a', -8, -22, 16, 1); }
  if (p.hat === 2) { R('#3b6fd6', -8, -25, 16, 5); R(C.white, -8, -21, 16, 2); R(C.white, -1, -28, 3, 3); }
}
