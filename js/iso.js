// Hub lobby drawn from a painted map (assets/hub.jpg, generated with Higgsfield from the chosen concept).
// Map space = "grid units": the image is 40 x 22.5 units. Walkable area + obstacles are hand-traced in those units.
// Press M in the lobby to show the walkable grid.
import { text, button, inRect } from './art.js';
import { drawFireSprite } from './fire.js';
import { drawHero } from './sprite.js';
import { drawIcon, UI_ICON, STONE_ICON, charDef } from './items.js';
import { Cloud } from './cloud.js';
import { sfx } from './audio.js';

const W = 480, H = 270;
const GW = 40, GH = 22.5, K = 30, ZOOM = 0.72;   // ZOOM < 1 shows more of the map (MMORPG-style wide view)                 // world px per grid unit -> map is 1200 x 675 world px
const HERO_H = 62;                                 // painted hero height on this map (logical px)

const OUTLINE = [[1.2, 3.7], [2.6, 2.9], [7, 5.0], [9, 6.5], [14, 5.9], [15, 5.0], [17.5, 4.4], [24.5, 4.4], [25.8, 5.6], [27, 6.6],
  [31.3, 6.7], [34, 5.6], [38.3, 3.4], [39.6, 4.1], [35.2, 6.9], [31, 8.9], [30.6, 12.6], [32, 14.8], [36, 15.3], [38, 15.6], [37, 16.6],
  [35, 17.3], [33, 19.8], [30.5, 19.6], [27, 17], [20, 19.5], [13.5, 17.3], [11.5, 18.2], [8.5, 19.7], [6.3, 18.8], [12.3, 15.6],
  [12.4, 12.0], [11.2, 10.6], [9, 9.9], [3.5, 10], [2, 9.4], [2.3, 6.8], [1.6, 4.6]];
const OBST_POLY = [
  [[19, 5.3], [21.5, 4.2], [23, 4.8], [20.5, 6.2]],          // car top
  [[5.5, 8.8], [6.5, 8], [9.5, 9.2], [8.5, 10]],              // car left
  [[28, 15.8], [29.5, 14.6], [32, 15.4], [30.5, 16.6]],       // car bottom right
  [[14, 13.4], [15.6, 13.0], [15.8, 14.6], [14.2, 14.8]],     // barricade left
  [[25, 13.3], [26.6, 13.0], [26.7, 14.4], [25.1, 14.7]],     // barricade right
  [[27.8, 12], [29, 11], [30.5, 12.6], [29.3, 13.6]],         // crates by the bunker
];
const OBST_CIRC = [[20, 10.6, 1.05], [4.6, 8.8, 0.6], [32.3, 6, 0.6], [36.8, 15.4, 0.6], [8.3, 16.8, 0.6],
  [13, 14.8, 0.3], [27.2, 15, 0.3], [17.3, 5.3, 0.3], [17.5, 16.6, 0.7], [23.5, 17.2, 0.8]];
const FIRES = [[20, 9.35, 2.4], [4.6, 8.35, 0.9], [32.3, 5.6, 0.9], [36.8, 15.0, 0.9], [8.3, 16.4, 0.9]];
const STATIONS = [
  { id: 'tower', label: 'TOWER', at: [11.5, 6.9], lh: 2.6 },
  { id: 'skills', label: 'SKILLS', at: [29, 7.3], lh: 2.6 },
  { id: 'bench', label: 'BENCH', at: [13.1, 13.3], lh: 2.6 },
  { id: 'dungeon', label: 'DUNGEON', at: [31.7, 14.1], lh: 2.8 },
  { id: 'range', label: 'RANGE', at: [14, 7.8], pad: 'rgba(47,240,255,', mode: 'range', lh: 1.4 },
  { id: 'hunt', label: 'HUNT', at: [26.3, 7.8], pad: 'rgba(255,58,154,', lh: 1.4 },
  { id: 'clay', label: 'CLAY', at: [20, 14.5], pad: 'rgba(255,138,42,', mode: 'clay', lh: 1.4 },
];

function inPoly(x, y, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function freeAt(x, y) {
  if (!inPoly(x, y, OUTLINE)) return false;
  if (OBST_POLY.some((p) => inPoly(x, y, p))) return false;
  return !OBST_CIRC.some(([cx, cy, r]) => Math.hypot(x - cx, (y - cy) * 1.6) < r); // circles are squashed iso ellipses
}
const R = 0.25;
const walkable = (x, y) => freeAt(x, y) && freeAt(x - R, y) && freeAt(x + R, y) && freeAt(x, y - R * 0.5) && freeAt(x, y + R * 0.5);

// coarse nav grid for click-to-walk
const NS = 0.5, NX = GW / NS, NY = Math.ceil(GH / NS);
const NAV = []; for (let i = 0; i < NX; i++) { NAV.push([]); for (let j = 0; j < NY; j++) NAV[i].push(walkable((i + 0.5) * NS, (j + 0.5) * NS)); }
function nearestFree(i, j) {
  for (let r = 0; r < 6; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < NX && y < NY && NAV[x][y]) return [x, y]; }
  return null;
}
function findPath(x, y, tx, ty) {
  const key = (a, b) => a * NY + b;
  const s = nearestFree(Math.floor(x / NS), Math.floor(y / NS)), e = nearestFree(Math.floor(tx / NS), Math.floor(ty / NS));
  if (!s || !e) return [];
  const exact = NAV[Math.floor(tx / NS)] && NAV[Math.floor(tx / NS)][Math.floor(ty / NS)];
  const [si, sj] = s, [ei, ej] = e, ok = (a, b) => a >= 0 && b >= 0 && a < NX && b < NY && NAV[a][b];
  const prev = new Map([[key(si, sj), -1]]), q = [[si, sj]];
  while (q.length) {
    const [a, b] = q.shift(); if (a === ei && b === ej) break;
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const na = a + da, nb = b + db, k = key(na, nb);
      if (prev.has(k) || !ok(na, nb) || (da && db && (!ok(a + da, b) || !ok(a, b + db)))) continue;
      prev.set(k, key(a, b)); q.push([na, nb]);
    }
  }
  if (!prev.has(key(ei, ej))) return [];
  const out = [exact ? [tx, ty] : [(ei + 0.5) * NS, (ej + 0.5) * NS]];
  for (let k = prev.get(key(ei, ej)); k !== -1 && k !== key(si, sj); k = prev.get(k)) out.unshift([(Math.floor(k / NY) + 0.5) * NS, ((k % NY) + 0.5) * NS]);
  return out;
}
function randomSpot(r) { for (;;) { const i = Math.floor(r() * NX), j = Math.floor(r() * NY); if (NAV[i][j]) return [(i + 0.5) * NS, (j + 0.5) * NS]; } }
function rng(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const map = new Image(); map.src = 'assets/hub.jpg';
const NAMES = ['NEON', 'RUST', 'VOLT', 'HEX', 'ASH', 'BYTE', 'GRIM', 'ZERO'];
const CHAT = ['LF PARTY DUNGEON', 'WTS PIERCE AMMO', 'TOWER 40 ANYONE?', 'GG', 'NEED FROST AMMO', 'AFK 5 MIN', 'BOSS AT 50 IS HARD'];

export class Lobby {
  constructor(G) { this.G = G; this.full = true; }
  enter() {
    this.log = this.log || [{ txt: 'WELCOME TO NEON CAMP', c: '#ffd04a' }, { txt: 'WALK ONTO A PAD OR USE THE BUTTONS', c: '#9fe0a0' }];
    this.p = { x: 20, y: 12.6, walk: 0, dir: 'down' };
    this.cam = { x: this.p.x * K, y: this.p.y * K };
    this.path = []; this.near = null; this.guard = true; this.debug = false;
    const r = rng(11);
    this.npcs = NAMES.map((name, i) => { const [x, y] = randomSpot(r); return { name: name + (10 + i * 7), char: ['scav', 'gunslinger', 'heavy', 'medic', 'ronin'][i % 5], hue: [0, 0, 0, 0, 0, 140, 200, 60][i], x, y, walk: 0, dir: 'down', wait: r() * 3, path: [], say: '', sayT: 0 }; });
  }
  move(a, dx, dy, sp) {
    let moved = false;
    if (walkable(a.x + dx * sp, a.y)) { a.x += dx * sp; moved = true; }
    if (walkable(a.x, a.y + dy * sp)) { a.y += dy * sp; moved = true; }
    if (dy < -0.3) a.dir = 'up'; else if (dy > 0.3) a.dir = 'down';
    if (dx > 0.2) a.right = true; else if (dx < -0.2) a.right = false;
    return moved;
  }
  update(dt) {
    const G = this.G, p = this.p, k = G.input.keys;
    let dx = 0, dy = 0;
    if (k.has('a') || k.has('ArrowLeft')) dx -= 1;
    if (k.has('d') || k.has('ArrowRight')) dx += 1;
    if (k.has('w') || k.has('ArrowUp')) dy -= 1;
    if (k.has('s') || k.has('ArrowDown')) dy += 1;
    if (dx || dy) this.path = [];
    else if (this.path.length) { const [wx, wy] = this.path[0]; const ex = wx - p.x, ey = wy - p.y; if (Math.hypot(ex, ey) < 0.12) this.path.shift(); else { dx = ex; dy = ey; } }
    const l = Math.hypot(dx, dy);
    if (l) { if (!this.move(p, dx / l, dy / l, 4.2 * dt)) this.path = []; p.walk += dt; } else p.walk = 0;
    this.cam.x += (p.x * K - this.cam.x) * Math.min(1, dt * 6); this.cam.y += (p.y * K - this.cam.y) * Math.min(1, dt * 6);

    let near = null;
    for (const q of STATIONS) if (Math.hypot(p.x - q.at[0], p.y - q.at[1]) < 0.8 && !(q.pad && this.path.length > 1)) near = q;
    if (near !== this.near) { this.near = near; if (near && !this.guard) this.activate(near); }
    if (!near) this.guard = false;

    const r = Math.random;
    for (const n of this.npcs) {
      n.sayT -= dt; if (n.sayT <= 0) n.say = '';
      if (n.wait > 0) { n.wait -= dt; n.walk = 0; if (n.wait <= 0) { const [tx, ty] = randomSpot(r); n.path = findPath(n.x, n.y, tx, ty); if (r() < 0.25) { n.say = CHAT[Math.floor(r() * CHAT.length)]; n.sayT = 3.5; this.log.push({ txt: `${n.name}: ${n.say}`, c: '#b8c4ff' }); if (this.log.length > 20) this.log.shift(); } } continue; }
      if (!n.path.length) { n.wait = 1 + r() * 4; continue; }
      const ex = n.path[0][0] - n.x, ey = n.path[0][1] - n.y, d = Math.hypot(ex, ey);
      if (d < 0.12) { n.path.shift(); continue; }
      if (!this.move(n, ex / d, ey / d, 2.6 * dt)) n.path = [];
      n.walk += dt;
    }
  }
  activate(q) {
    sfx.click();
    const G = this.G;
    if (q.id === 'hunt') return G.go('hunt');
    if (q.id === 'bench') return G.go('bench');
    if (q.id === 'tower') return G.go('hunt', { tower: true });
    if (q.id === 'skills') return G.go('skills');
    if (q.id === 'dungeon') return G.go('hunt', { dungeon: true, tier: 1 });
    G.go('shoot', { mode: q.mode });
  }
  view() {
    const VW = (this.G.VW || W) / ZOOM, HH = H / ZOOM, mw = GW * K, mh = GH * K;
    const cx = Math.max(VW / 2, Math.min(mw - VW / 2, this.cam.x)), cy = Math.max(HH / 2, Math.min(mh - HH / 2, this.cam.y));
    return { ox: VW / 2 - cx, oy: HH / 2 - cy };
  }
  draw(ctx) {
    const G = this.G, t = G.t, p = this.p, prof = G.profile, m = G.input.pointer, VW = G.VW || W;
    ctx.fillStyle = '#07080d'; ctx.fillRect(0, 0, VW, H);
    if (!map.complete || !map.naturalWidth) { text(ctx, 'LOADING MAP...', VW / 2, H / 2, { size: 8, align: 'center' }); return; }
    const { ox, oy } = this.view();
    const S = (x, y) => [ox + x * K, oy + y * K];
    ctx.save(); ctx.scale(ZOOM, ZOOM);
    ctx.drawImage(map, ox, oy, GW * K, GH * K);

    // animated light on top of the painted map
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, col + a + ')'); g.addColorStop(1, col + '0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
    STATIONS.filter((q) => q.pad).forEach((q) => { const [x, y] = S(q.at[0], q.at[1]); glow(x, y, 46, q.pad, 0.12 + Math.sin(t * 3) * 0.06 + (this.near === q ? 0.15 : 0)); });
    FIRES.forEach(([fx, fy, s], i) => { const [x, y] = S(fx, fy); glow(x, y - 10 * s, 50 * s, 'rgba(255,130,40,', 0.12 + Math.sin(t * 9 + i) * 0.04); });
    ctx.restore();

    // y-sorted: fire sprites, npcs, player
    const objs = [];
    FIRES.forEach(([fx, fy, s], i) => { const [x, y] = S(fx, fy); objs.push([fy, () => drawFireSprite(ctx, x, y, t, s, i * 0.37)]); });
    this.npcs.forEach((n) => { const [x, y] = S(n.x, n.y); objs.push([n.y, () => drawHero(ctx, x, y, { char: n.char, dir: n.dir, walk: n.walk, faceRight: n.right, hue: n.hue, h: HERO_H })]); });
    const [px, py] = S(p.x, p.y);
    objs.push([p.y, () => drawHero(ctx, px, py, { char: prof.char, dir: p.dir, walk: p.walk, faceRight: p.right, h: HERO_H })]);
    objs.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());

    if (this.debug) {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#00ff66';
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) if (NAV[i][j]) { const [x, y] = S(i * NS, j * NS); ctx.fillRect(x, y, NS * K - 1, NS * K - 1); }
      ctx.restore();
    }

    // world labels
    STATIONS.forEach((q) => {
      const [x, y] = S(q.at[0], q.at[1] - q.lh), near = this.near === q;
      if (x < -40 || x > VW / ZOOM + 40 || y < -10 || y > H / ZOOM + 10) return;
      text(ctx, q.label, x, y - (near ? Math.abs(Math.sin(t * 6)) * 2 : 0), { size: 8, color: near ? '#ffd04a' : '#ffffff', align: 'center' });
    });
    this.npcs.forEach((n) => {
      const [x, y] = S(n.x, n.y); if (x < -40 || x > VW / ZOOM + 40 || y < -10 || y > H / ZOOM + 70) return;
      text(ctx, n.name, x, y - 66, { size: 5, color: '#8fd0ff', align: 'center' });
      if (n.say) { ctx.font = '5px "Press Start 2P", monospace'; const w = ctx.measureText(n.say).width + 8; ctx.fillStyle = 'rgba(240,240,250,0.92)'; ctx.fillRect(x - w / 2, y - 84, w, 11); text(ctx, n.say, x, y - 76, { size: 5, color: '#141519', align: 'center', shadow: false }); }
    });
    text(ctx, prof.name, px, py - 66, { size: 6, align: 'center', color: '#ffd04a' });
    ctx.restore();
    const vg = ctx.createRadialGradient(VW / 2, H / 2, H * 0.45, VW / 2, H / 2, VW * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, H);
    this.drawHud(ctx, VW, ox, oy);
  }

  // ---------------------------------------------------------------- MMORPG-style HUD
  panel(ctx, x, y, w, h) { ctx.fillStyle = 'rgba(14,12,20,0.8)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(255,200,120,0.28)'; ctx.lineWidth = 0.8; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
  bar(ctx, x, y, w, h, f, col) { ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = col; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h / 2); }
  drawHud(ctx, VW, ox, oy) {
    const G = this.G, p = this.p, prof = G.profile, m = G.input.pointer, ch = charDef(prof.char);
    this.btns = [];
    // player frame
    this.panel(ctx, 4, 4, 156, 48);
    ctx.save(); ctx.beginPath(); ctx.arc(24, 25, 17, 0, 6.3); ctx.fillStyle = '#2a2430'; ctx.fill(); ctx.clip(); drawHero(ctx, 24, 84, { char: prof.char, h: 86, shadow: false }); ctx.restore();
    ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(24, 25, 17, 0, 6.3); ctx.stroke();
    this.panel(ctx, 8, 39, 32, 10); text(ctx, `LV ${prof.level || 1}`, 24, 47, { size: 4, color: '#ffd04a', align: 'center' });
    text(ctx, prof.name, 46, 13, { size: 5 }); text(ctx, ch.name, 156, 13, { size: 3, color: '#9fb0e0', align: 'right' });
    const hp = 5 + ((ch.stats.hpMax || 0));
    this.bar(ctx, 46, 18, 106, 7, 1, '#e0503a'); text(ctx, `HP ${hp}/${hp}`, 99, 24, { size: 3, align: 'center' });
    const tb = prof.tower.best || 0;
    this.bar(ctx, 46, 28, 106, 5, tb / 100, '#3a8ae0'); text(ctx, `TOWER ${tb}/100`, 99, 32, { size: 3, align: 'center' });
    drawIcon(ctx, 'ui', UI_ICON.coin, 46, 37, 10); text(ctx, String(prof.coins), 58, 45, { size: 4, color: '#ffd04a' });
    drawIcon(ctx, 'ui', UI_ICON.gem, 96, 37, 10); text(ctx, String(prof.perks.length), 108, 45, { size: 4, color: '#ff8ad8' });
    drawIcon(ctx, 'ui', UI_ICON.bag, 126, 37, 10); text(ctx, String((prof.inv || []).length), 138, 45, { size: 4, color: '#d8dce8' });
    // buffs = equipped perk stones
    let bx = 6;
    for (const u of prof.equip) { const it = prof.perks.find((q) => q.u === u); if (!it) continue; drawIcon(ctx, 'stone', STONE_ICON[it.id] || 0, bx, 55, 12); bx += 14; }
    if (Cloud.status === 'in' && Cloud.synced) text(ctx, Cloud.synced, bx + 2, 64, { size: 4, color: Cloud.synced === 'SAVE FAILED' ? '#ff7a5a' : '#7ad67a' });
    // nearby players panel
    const near = this.npcs.map((n) => ({ n, d: Math.hypot(n.x - p.x, n.y - p.y) })).sort((a, b) => a.d - b.d).slice(0, 3);
    this.panel(ctx, 4, 70, 104, 72); text(ctx, `NEARBY ${near.length}/${this.npcs.length}`, 8, 78, { size: 4, color: '#ffd04a' });
    near.forEach(({ n, d }, i) => {
      const y = 82 + i * 20; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(7, y, 98, 18);
      ctx.save(); ctx.beginPath(); ctx.rect(8, y + 1, 15, 16); ctx.clip(); drawHero(ctx, 15.5, y + 42, { char: n.char, h: 46, shadow: false, hue: n.hue }); ctx.restore();
      text(ctx, n.name, 26, y + 7, { size: 3 }); text(ctx, `${d.toFixed(0)}M`, 102, y + 7, { size: 3, color: '#9fb0e0', align: 'right' });
      text(ctx, charDef(n.char).name, 26, y + 14, { size: 3, color: '#8fd0ff' });
    });
    // top-right icon bar
    const icons = [{ i: UI_ICON.bag, l: 'BAG', go: 'bag' }, { i: UI_ICON.gem, l: 'PERKS', go: 'perks' }, { i: UI_ICON.trophy, l: 'SKILLS', go: 'skills' }, { i: UI_ICON.skull, l: 'CHAR', go: 'creator' }, { i: UI_ICON.cog, l: 'BENCH', go: 'bench' }];
    icons.forEach((b, i) => {
      const x = VW - 4 - (icons.length - i) * 23, y = 4, hot = inRect(m.x, m.y, x, y, 21, 21);
      this.panel(ctx, x, y, 21, 21); if (hot) { ctx.fillStyle = 'rgba(255,200,100,0.22)'; ctx.fillRect(x, y, 21, 21); text(ctx, b.l, x + 10.5, y + 28, { size: 3, align: 'center' }); }
      drawIcon(ctx, 'ui', b.i, x + 2, y + 2, 17); this.btns.push({ x, y, w: 21, h: 21, act: () => { sfx.click(); G.go(b.go); } });
    });
    // circular minimap
    const R = 34, cx = VW - 4 - R, cy = 36 + R, mk = 2.4;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.3); ctx.fillStyle = '#0a0a10'; ctx.fill(); ctx.clip();
    ctx.drawImage(map, cx - p.x * mk, cy - p.y * mk, GW * mk, GH * mk);
    STATIONS.forEach((q) => { const x = cx + (q.at[0] - p.x) * mk, y = cy + (q.at[1] - p.y) * mk; ctx.fillStyle = q.pad ? q.pad + '1)' : '#ffd04a'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.3); ctx.fill(); });
    this.npcs.forEach((n) => { ctx.fillStyle = '#8fd0ff'; ctx.fillRect(cx + (n.x - p.x) * mk - 0.8, cy + (n.y - p.y) * mk - 0.8, 1.6, 1.6); });
    ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, 2, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#c8a060'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.3); ctx.stroke();
    text(ctx, 'NEON CAMP', cx, cy + R + 8, { size: 4, color: '#e8d8b8', align: 'center' });
    text(ctx, `ONLINE ${this.npcs.length + 1}`, cx, cy + R + 15, { size: 3, color: '#7ad67a', align: 'center' });
    // chat log
    const cw = Math.min(200, VW * 0.4); this.panel(ctx, 4, H - 52, cw, 48);
    ctx.save(); ctx.beginPath(); ctx.rect(4, H - 52, cw, 48); ctx.clip();
    this.log.slice(-6).forEach((l, i) => text(ctx, l.txt, 8, H - 43 + i * 7.5, { size: 3, color: l.c }));
    ctx.restore();
    // action cluster: big GO button (enter the nearest station) + quick travel
    const ax = VW - 34, ay = H - 34, q = this.near;
    ctx.beginPath(); ctx.arc(ax, ay, 25, 0, 6.3); ctx.fillStyle = q ? 'rgba(120,60,20,0.9)' : 'rgba(20,16,20,0.8)'; ctx.fill(); ctx.strokeStyle = '#e8b83a'; ctx.lineWidth = 1.5; ctx.stroke();
    drawIcon(ctx, 'ui', UI_ICON.standard, ax - 13, ay - 17, 26);
    text(ctx, q ? q.label : 'WALK', ax, ay + 17, { size: 3, color: '#e8c23a', align: 'center' });
    this.btns.push({ x: ax, y: ay, r: 25, act: () => { if (q) this.activate(q); } });
    const QUICK = [['hunt', UI_ICON.skull], ['tower', UI_ICON.trophy], ['dungeon', UI_ICON.explosive], ['range', UI_ICON.pierce], ['clay', UI_ICON.frost]];
    QUICK.forEach(([id, icon], i) => {
      const st = STATIONS.find((z) => z.id === id), a = Math.PI + i * 0.4 - 0.1, x = ax + Math.cos(a) * 46 + 6, y = ay + Math.sin(a) * 46 + 6, r = 12, hot = Math.hypot(m.x - x, m.y - y) < r;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fillStyle = hot ? 'rgba(90,60,30,0.95)' : 'rgba(20,16,20,0.85)'; ctx.fill(); ctx.strokeStyle = st.pad ? st.pad + '0.9)' : '#9fb0e0'; ctx.lineWidth = 1; ctx.stroke();
      drawIcon(ctx, 'ui', icon, x - 9, y - 9, 18);
      if (hot) { this.panel(ctx, x - 22, y - r - 14, 44, 10); text(ctx, st.label, x, y - r - 7, { size: 3, align: 'center' }); }
      this.btns.push({ x, y, r, act: () => { sfx.click(); this.walkTo(st.at[0], st.at[1]); } });
    });
    if (q) { this.panel(ctx, VW / 2 - 70, 6, 140, 18); text(ctx, `${q.label} - PRESS E OR TAP GO`, VW / 2, 18, { size: 4, color: '#ffd04a', align: 'center' }); }
  }
  onKey(k) {
    if (k === 'm' || k === 'M') this.debug = !this.debug;
    if (k === 'i' || k === 'I' || k === 'b' || k === 'B') this.G.go('bag');
    if ((k === 'e' || k === 'Enter' || k === ' ') && this.near) this.activate(this.near);
  }
  onDown(x, y) {
    sfx.unlock();
    for (const b of this.btns || []) if (b.r ? Math.hypot(x - b.x, y - b.y) < b.r : inRect(x, y, b.x, b.y, b.w, b.h)) { b.act(); return; }
    const { ox, oy } = this.view(); x /= ZOOM; y /= ZOOM;
    for (const q of STATIONS) { const sx = ox + q.at[0] * K, sy = oy + (q.at[1] - q.lh) * K; if (inRect(x, y, sx - 26, sy - 10, 52, 14)) { this.walkTo(q.at[0], q.at[1]); return; } }
    this.walkTo((x - ox) / K, (y - oy) / K);
  }
  walkTo(x, y) { this.path = findPath(this.p.x, this.p.y, x, y); }
}
