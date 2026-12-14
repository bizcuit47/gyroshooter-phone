import { C, rect, text, button, inRect, drawFire, drawTent, drawTree, drawChibi, drawClay } from './art.js';
import { HAIR_COLORS, SKINS, OUTFITS, HAIR_STYLES, HATS, defaultProfile, saveProfile } from './save.js';
import { sfx } from './audio.js';

const W = 480, H = 270;
const NAMES = ['MOSS', 'EMBER', 'PINE', 'LUNA', 'BEAR', 'FERN', 'COMET', 'OTTER', 'MAPLE', 'SPARK'];

function stars(ctx, t) {
  for (let i = 0; i < 40; i++) {
    const x = (i * 97) % W, y = (i * 53) % 130;
    if (Math.sin(t * 2 + i) > -0.3) rect(ctx, '#ffe9a8', x, y, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
  }
}

function embers(ctx, x, y, t) {
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.5 + i / 7) % 1;
    rect(ctx, k < 0.5 ? C.fireHi : C.fire, x + Math.sin(i * 7 + t * 2) * 10 * k + (i - 3) * 2, y - 14 - k * 46, 2, 2);
  }
}

// ---------------------------------------------------------------- Title
export class Title {
  constructor(G) { this.G = G; }
  enter() { this.hasProfile = !!this.G.hasSavedProfile; }
  update() {}
  draw(ctx) {
    const G = this.G, t = G.t;
    rect(ctx, C.night, 0, 0, W, H); rect(ctx, C.navy, 0, 120, W, 60);
    stars(ctx, t);
    rect(ctx, C.grass, 0, 170, W, 100); rect(ctx, C.grass2, 0, 170, W, 6);
    [[30, 176, 1.3], [90, 182, 1], [380, 178, 1.2], [440, 184, 1.4], [330, 190, 0.9]].forEach(([x, y, s]) => drawTree(ctx, x, y, s));
    drawTent(ctx, 120, 214, 1.2); drawTent(ctx, 360, 218, 1.1);
    const gl = ctx.createRadialGradient(240, 205, 4, 240, 205, 80); gl.addColorStop(0, 'rgba(255,154,46,0.35)'); gl.addColorStop(1, 'rgba(255,154,46,0)');
    ctx.fillStyle = gl; ctx.fillRect(140, 125, 200, 145);
    drawFire(ctx, 240, 212, t, 1.5); embers(ctx, 240, 212, t);
    text(ctx, 'GYRO CAMP', W / 2, 62, { size: 26, color: C.gold, align: 'center' });
    text(ctx, 'AIM WITH YOUR PHONE', W / 2, 84, { size: 8, color: '#9fb0e0', align: 'center' });
    this.btns = [];
    const p = G.profile;
    if (p && G.hasSavedProfile) {
      this.btns.push({ label: 'CONTINUE: ' + p.name, x: 140, y: 104, w: 200, h: 20, act: () => G.go('lobby') });
      this.btns.push({ label: 'NEW CAMPER', x: 180, y: 130, w: 120, h: 16, act: () => { G.profile = defaultProfile(); G.go('creator'); } });
    } else {
      this.btns.push({ label: 'PLAY AS GUEST', x: 160, y: 108, w: 160, h: 22, act: () => { G.profile = defaultProfile(); G.go('creator'); } });
    }
    const m = G.input.pointer;
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h) }));
    text(ctx, 'GUEST PROGRESS SAVES IN THIS BROWSER', W / 2, H - 8, { size: 6, color: '#6f7fae', align: 'center' });
  }
  onDown(x, y) { sfx.unlock(); const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b) { sfx.click(); b.act(); } }
}

// ---------------------------------------------------------------- Creator
const ROWS = [
  { key: 'hair', label: 'HAIR', n: HAIR_STYLES.length, val: (p) => HAIR_STYLES[p.hair] },
  { key: 'hairColor', label: 'COLOR', n: HAIR_COLORS.length, swatch: (p) => HAIR_COLORS[p.hairColor] },
  { key: 'skin', label: 'SKIN', n: SKINS.length, swatch: (p) => SKINS[p.skin] },
  { key: 'outfit', label: 'OUTFIT', n: OUTFITS.length, swatch: (p) => OUTFITS[p.outfit] },
  { key: 'hat', label: 'HAT', n: HATS.length, val: (p) => HATS[p.hat] },
];

export class Creator {
  constructor(G) { this.G = G; }
  enter() { this.walk = 0; }
  update(dt) { this.walk += dt; }
  draw(ctx) {
    const G = this.G, t = G.t, p = G.profile, m = G.input.pointer;
    rect(ctx, C.night, 0, 0, W, H); stars(ctx, t);
    rect(ctx, C.grass, 0, 190, W, 80);
    drawFire(ctx, 40, 228, t, 1); drawTent(ctx, 205, 226, 1.1);
    drawChibi(ctx, 120, 220, p, { scale: 5, walk: 0 });
    text(ctx, 'CREATE YOUR CAMPER', W / 2, 24, { size: 11, color: C.gold, align: 'center' });
    this.btns = [];
    ROWS.forEach((r, i) => {
      const y = 50 + i * 28;
      text(ctx, r.label, 262, y + 12, { size: 7, color: '#9fb0e0' });
      this.btns.push({ x: 318, y, w: 18, h: 18, label: '<', act: () => { p[r.key] = (p[r.key] + r.n - 1) % r.n; sfx.click(); } });
      this.btns.push({ x: 440, y, w: 18, h: 18, label: '>', act: () => { p[r.key] = (p[r.key] + 1) % r.n; sfx.click(); } });
      if (r.swatch) rect(ctx, r.swatch(p), 350, y + 2, 76, 14);
      else text(ctx, r.val(p), 388, y + 13, { size: 7, align: 'center' });
    });
    text(ctx, p.name, 350, 202, { size: 8, color: C.gold, align: 'center' });
    this.btns.push({ x: 262, y: 212, w: 58, h: 16, label: 'RANDOM', size: 6, act: () => { p.name = NAMES[Math.floor(Math.random() * NAMES.length)] + Math.floor(Math.random() * 90 + 10); sfx.click(); } });
    this.btns.push({ x: 326, y: 212, w: 48, h: 16, label: 'EDIT', size: 6, act: () => { const n = (window.prompt('Camper name (max 12)', p.name) || '').trim().toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 12); if (n) p.name = n; } });
    this.btns.push({ x: 380, y: 236, w: 96, h: 24, label: 'START', act: () => { saveProfile(p); G.hasSavedProfile = true; G.go('lobby'); } });
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h), size: b.size || 8 }));
  }
  onDown(x, y) { sfx.unlock(); const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b) b.act(); }
}

// ---------------------------------------------------------------- Lobby
const PORTALS = [
  { id: 'range', label: 'RANGE', x: 66, y: 118, mode: 'range' },
  { id: 'clay', label: 'CLAY', x: 414, y: 118, mode: 'clay' },
  { id: 'phone', label: 'PHONE', x: 240, y: 60 },
];
const TREES = [[20, 40], [60, 28], [110, 36], [160, 24], [320, 26], [372, 36], [426, 26], [462, 44], [14, 150], [30, 226], [460, 150], [452, 232], [100, 250], [380, 250]];

export class Lobby {
  constructor(G) { this.G = G; this.dark = document.createElement('canvas'); this.dark.width = W; this.dark.height = H; }
  enter() {
    this.p = { x: 240, y: 170, tx: 240, ty: 170, walk: 0, dir: 'down' };
    this.near = null;
    this.guard = true;
  }
  update(dt) {
    const G = this.G, p = this.p, k = G.input.keys;
    let dx = 0, dy = 0;
    if (k.has('a') || k.has('ArrowLeft')) dx -= 1;
    if (k.has('d') || k.has('ArrowRight')) dx += 1;
    if (k.has('w') || k.has('ArrowUp')) dy -= 1;
    if (k.has('s') || k.has('ArrowDown')) dy += 1;
    if (dx || dy) { p.tx = p.x; p.ty = p.y; const l = Math.hypot(dx, dy); dx /= l; dy /= l; }
    else { const ex = p.tx - p.x, ey = p.ty - p.y, l = Math.hypot(ex, ey); if (l > 2) { dx = ex / l; dy = ey / l; } }
    const moving = !!(dx || dy);
    p.walk = moving ? p.walk + dt : 0;
    if (dy < -0.3) p.dir = 'up'; else if (dy > 0.3) p.dir = 'down';
    p.x = Math.max(12, Math.min(W - 12, p.x + dx * 78 * dt));
    p.y = Math.max(70, Math.min(H - 6, p.y + dy * 78 * dt));
    // keep out of the campfire
    const fx = p.x - 240, fy = p.y - 150, fd = Math.hypot(fx, fy);
    if (fd < 22) { p.x = 240 + fx / (fd || 1) * 22; p.y = 150 + fy / (fd || 1) * 22; }

    let near = null;
    for (const q of PORTALS) if (Math.hypot(p.x - q.x, p.y - (q.y + 8)) < 24) near = q;
    if (near !== this.near) {
      this.near = near;
      if (near && !this.guard) this.activate(near);
    }
    if (!near) this.guard = false;
    if (this.guard && !near) this.guard = false;
  }
  activate(q) {
    sfx.click();
    if (q.id === 'phone') { this.G.openPhone(); return; }
    this.G.go('shoot', { mode: q.mode });
  }
  draw(ctx) {
    const G = this.G, t = G.t, p = this.p, prof = G.profile, m = G.input.pointer;
    rect(ctx, C.grass, 0, 0, W, H);
    for (let i = 0; i < 60; i++) rect(ctx, i % 3 ? C.grass2 : C.grass3, (i * 83) % W, (i * 47) % H, 3, 2);
    rect(ctx, '#2d2a22', 200, 100, 80, 8); rect(ctx, '#2d2a22', 236, 100, 8, 100);   // dirt paths
    rect(ctx, '#2d2a22', 70, 126, 340, 8);
    const objs = [];
    TREES.forEach(([x, y]) => objs.push({ y, f: () => drawTree(ctx, x, y, 1.2) }));
    objs.push({ y: 96, f: () => drawTent(ctx, 150, 96, 1.2) }, { y: 100, f: () => drawTent(ctx, 330, 100, 1.2) });
    objs.push({ y: 150, f: () => { drawFire(ctx, 240, 156, t, 1.4); embers(ctx, 240, 156, t); } });
    objs.push({ y: p.y, f: () => { drawChibi(ctx, p.x, p.y, prof, { dir: p.dir, walk: p.walk }); text(ctx, prof.name, p.x, p.y - 30, { size: 6, align: 'center' }); } });
    PORTALS.forEach((q) => objs.push({ y: q.y + 8, f: () => this.sign(ctx, q, t) }));
    objs.sort((a, b) => a.y - b.y).forEach((o) => o.f());

    // night + light around the fire and signs
    const d = this.dark.getContext('2d');
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
    d.fillStyle = 'rgba(6,10,34,0.45)'; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    const light = (x, y, r, a) => { const g = d.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill(); };
    light(240, 150, 175 + Math.sin(t * 8) * 4, 0.95);
    PORTALS.forEach((q) => light(q.x, q.y, 46, 0.7));
    light(p.x, p.y - 10, 26, 0.35);
    ctx.drawImage(this.dark, 0, 0);

    // HUD
    rect(ctx, 'rgba(8,12,34,0.7)', 6, 6, 130, 18);
    text(ctx, prof.name + '  LV' + prof.level, 12, 18, { size: 7, color: C.gold });
    const ph = G.input.phone;
    button(ctx, ph.status === 'connected' ? 'PHONE: ON' : 'PHONE', W - 76, 6, 70, 18, { hot: inRect(m.x, m.y, W - 76, 6, 70, 18), size: 7, color: ph.status === 'connected' ? '#2f7a45' : '#2a3a63' });
    button(ctx, 'EDIT', W - 126, 6, 44, 18, { hot: inRect(m.x, m.y, W - 126, 6, 44, 18), size: 7 });
    text(ctx, G.input.isTouch ? 'TAP TO WALK' : 'WASD / CLICK TO WALK', W / 2, H - 6, { size: 6, color: '#8fa0d0', align: 'center' });
  }
  sign(ctx, q, t) {
    rect(ctx, 'rgba(0,0,0,0.3)', q.x - 14, q.y + 8, 28, 4);
    rect(ctx, C.wood, q.x - 2, q.y - 4, 4, 16);
    rect(ctx, C.wood2, q.x - 18, q.y - 22, 36, 20);
    rect(ctx, C.wood, q.x - 18, q.y - 22, 36, 2);
    if (q.id === 'clay') { rect(ctx, C.clay, q.x - 7, q.y - 16, 14, 5); rect(ctx, C.clayHi, q.x - 5, q.y - 16, 10, 1); }
    if (q.id === 'range') { ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y - 12, 6, 0, 7); ctx.stroke(); rect(ctx, C.red, q.x - 1, q.y - 13, 2, 2); }
    if (q.id === 'phone') { rect(ctx, C.ink, q.x - 4, q.y - 19, 8, 12); rect(ctx, '#3b6fd6', q.x - 3, q.y - 18, 6, 9); }
    const near = this.near === q;
    text(ctx, q.label, q.x, q.y - 28 - (near ? Math.abs(Math.sin(t * 6)) * 2 : 0), { size: 7, color: near ? C.gold : C.white, align: 'center' });
  }
  onDown(x, y) {
    sfx.unlock();
    if (inRect(x, y, W - 76, 6, 70, 18)) { this.G.openPhone(); return; }
    if (inRect(x, y, W - 126, 6, 44, 18)) { this.G.go('creator'); return; }
    for (const q of PORTALS) if (inRect(x, y, q.x - 20, q.y - 30, 40, 44)) { this.p.tx = q.x; this.p.ty = q.y + 10; return; }
    this.p.tx = x; this.p.ty = Math.max(70, y);
  }
}

// ---------------------------------------------------------------- Shooting (Clay + Range)
const K = 4.6;                        // screen pixels per degree of aim
const CLAYS = 25, MAG = 12;

export class Shoot {
  constructor(G) { this.G = G; }
  enter(opts) {
    this.mode = opts.mode || 'clay';
    this.state = 'intro';
    this.reset();
    this.G.input.onPhoneEvent = (t) => { if (t === 'f') this.fire(); else if (t === 'r') this.reload(); else if (t === 'c') this.G.input.recenter(); };
  }
  exit() { this.G.input.onPhoneEvent = null; }
  reset() {
    this.ammo = MAG; this.reloading = 0; this.score = 0; this.streak = 0; this.best = 0; this.broken = 0; this.launched = 0; this.hits = 0; this.shots = 0;
    this.clays = []; this.parts = []; this.cans = []; this.timer = 0; this.next = 1.5; this.shake = 0; this.flash = 0; this.msg = ''; this.msgT = 0;
    this.cx = W / 2; this.cy = 110; this.remaining = this.mode === 'range' ? 40 : 0; this.canTimer = 0;
    this.state = this.state === 'intro' ? 'intro' : 'play';
  }
  sendAmmo() { this.G.input.sendPhone({ t: 'ammo', n: this.ammo, max: MAG, rl: this.reloading > 0 ? 1 : 0 }); }

  update(dt) {
    const G = this.G, inp = G.input;
    // crosshair
    const mode = inp.mode;
    if (mode === 'mouse') { this.cx = inp.pointer.x; this.cy = inp.pointer.y; }
    else { const a = inp.aim(); this.cx = W / 2 + a.yaw * K; this.cy = 120 - a.pitch * K; }
    this.cx = Math.max(4, Math.min(W - 4, this.cx)); this.cy = Math.max(14, Math.min(H - 20, this.cy));

    if (this.reloading > 0) { this.reloading -= dt; if (this.reloading <= 0) { this.reloading = 0; this.ammo = MAG; this.sendAmmo(); } }
    this.shake = Math.max(0, this.shake - dt * 14); this.flash = Math.max(0, this.flash - dt * 6); this.msgT = Math.max(0, this.msgT - dt);
    this.parts = this.parts.filter((q) => { q.vy += 260 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; return q.life > 0; });
    if (this.state !== 'play') return;

    if (this.mode === 'clay') this.updateClay(dt); else this.updateRange(dt);
  }

  updateClay(dt) {
    this.timer += dt;
    if (this.launched < CLAYS && this.clays.length === 0) {
      this.next -= dt;
      if (this.next <= 0) this.launch();
    }
    for (const c of this.clays) {
      c.t += dt;
      const k = c.t / c.T;
      c.x = c.x0 + (c.x1 - c.x0) * k; c.y = c.y0 + (c.y1 - c.y0) * k;
      c.h = c.hv * c.t - 0.5 * c.g * c.t * c.t;
      if (c.t >= c.T) c.dead = true;
    }
    const missed = this.clays.filter((c) => c.dead && !c.broken);
    if (missed.length) { this.streak = 0; this.msg = 'MISS'; this.msgT = 0.8; this.next = 1.0; }
    this.clays = this.clays.filter((c) => !c.dead && !c.broken);
    if (this.launched >= CLAYS && this.clays.length === 0 && this.state === 'play') this.finish();
    if (this.clays.length === 0 && missed.length === 0 && this.broken >= 0) { /* wait for next launch */ }
  }

  launch() {
    const i = this.launched++;
    const prog = i / (CLAYS - 1);
    const left = Math.random() < 0.5;
    const T = 3.0 - prog * 1.1, peak = 34 + Math.random() * 26;
    const x0 = left ? 20 : W - 20, y0 = 205;
    this.clays.push({ x0, y0, x1: left ? W - 40 - Math.random() * 120 : 40 + Math.random() * 120, y1: 40 + Math.random() * 70, T, t: 0, g: 8 * peak / (T * T), hv: 4 * peak / T, x: x0, y: y0, h: 0 });
    this.next = 1.3;
  }

  updateRange(dt) {
    this.remaining -= dt;
    this.canTimer -= dt;
    if (this.canTimer <= 0 && this.cans.length < 3) {
      this.canTimer = 0.55 + Math.random() * 0.5;
      const used = this.cans.map((c) => c.slot);
      const free = [...Array(8).keys()].filter((s) => !used.includes(s));
      if (free.length) { const slot = free[Math.floor(Math.random() * free.length)]; this.cans.push({ slot, x: 60 + (slot % 4) * 120 + (Math.random() * 20 - 10), y: slot < 4 ? 80 : 150, life: 1.3 + Math.random() * 0.9, age: 0 }); }
    }
    this.cans.forEach((c) => { c.age += dt; });
    this.cans = this.cans.filter((c) => c.age < c.life);
    if (this.remaining <= 0) this.finish();
  }

  finish() {
    this.state = 'done';
    const p = this.G.profile, key = this.mode;
    if (this.score > (p.best[key] || 0)) { p.best[key] = this.score; saveProfile(p); this.newBest = true; } else this.newBest = false;
    sfx.win();
  }

  rating() {
    if (this.mode === 'range') return this.score >= 300 ? 'GOLD' : this.score >= 180 ? 'SILVER' : this.score >= 90 ? 'BRONZE' : 'KEEP GOING';
    const r = this.broken / CLAYS;
    return r >= 0.96 ? 'PERFECT' : r >= 0.84 ? 'GOLD' : r >= 0.64 ? 'SILVER' : r >= 0.4 ? 'BRONZE' : 'KEEP GOING';
  }

  fire() {
    if (this.state === 'intro') return;
    if (this.state === 'done') { if (this.doneAge > 1) { this.state = 'play'; this.reset(); } return; }
    if (this.reloading > 0) return;
    if (this.ammo <= 0) { sfx.empty(); this.reload(); return; }
    this.ammo--; this.shots++; this.shake = 2; this.flash = 1; sfx.shot();
    let hit = false;
    if (this.mode === 'clay') {
      for (const c of this.clays) {
        if (!c.broken && Math.hypot(this.cx - c.x, this.cy - (c.y - c.h)) < 12) {
          c.broken = true; hit = true; this.hits++; this.broken++; this.streak++; this.best = Math.max(this.best, this.streak);
          this.score += 10 + Math.min(this.streak - 1, 5) * 2; this.shatter(c.x, c.y - c.h); this.next = 1.0;
          this.msg = this.streak > 1 ? 'x' + this.streak + '!' : 'NICE'; this.msgT = 0.8;
        }
      }
    } else {
      for (const c of this.cans) {
        if (Math.hypot(this.cx - c.x, this.cy - (c.y - 6)) < 13) {
          this.cans = this.cans.filter((q) => q !== c); hit = true; this.hits++; this.streak++;
          this.score += 10 + Math.max(0, Math.round((1 - c.age / c.life) * 10)); this.shatter(c.x, c.y - 6, '#c9ccd6');
        }
      }
      if (!hit) this.streak = 0;
    }
    if (hit) sfx.hit();
    this.G.input.sendPhone({ t: 'fx', k: hit ? 'hit' : 'shot' });
    this.sendAmmo();
    if (this.ammo <= 0) this.reload();
  }

  reload() { if (this.reloading > 0 || this.ammo >= MAG) return; this.reloading = 1.4; sfx.reload(); this.sendAmmo(); }

  shatter(x, y, color = C.clay) {
    for (let i = 0; i < 12; i++) this.parts.push({ x, y, vx: (Math.random() - 0.5) * 150, vy: -Math.random() * 110, life: 0.5 + Math.random() * 0.4, c: i % 3 ? color : C.clayHi });
  }

  draw(ctx) {
    const G = this.G, t = G.t, inp = G.input, m = inp.pointer;
    this.doneAge = (this.doneAge || 0) + (this.state === 'done' ? 1 / 60 : -(this.doneAge || 0));
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

    // field
    rect(ctx, C.grass, 0, 0, W, H);
    for (let i = 0; i < 70; i++) rect(ctx, i % 3 ? C.grass2 : C.grass3, (i * 83) % W, (i * 47) % H, 3, 2);
    rect(ctx, '#2d2a22', 0, 232, W, 38);
    [[20, 20], [70, 14], [140, 18], [340, 16], [410, 14], [462, 22]].forEach(([x, y]) => drawTree(ctx, x, y + 12, 1.1));
    if (this.mode === 'clay') {
      rect(ctx, '#1a1f2e', 4, 196, 32, 24); rect(ctx, '#2a3150', 4, 196, 32, 4);
      rect(ctx, '#1a1f2e', W - 36, 196, 32, 24); rect(ctx, '#2a3150', W - 36, 196, 32, 4);
    } else {
      for (let s = 0; s < 8; s++) { const x = 60 + (s % 4) * 120, y = s < 4 ? 80 : 150; rect(ctx, C.wood, x - 14, y, 28, 6); rect(ctx, C.wood2, x - 14, y, 28, 2); }
    }
    // targets
    this.cans.forEach((c) => {
      const rise = Math.min(1, c.age / 0.12), fade = c.life - c.age < 0.2 ? (c.life - c.age) / 0.2 : 1;
      ctx.globalAlpha = fade;
      rect(ctx, '#c9ccd6', c.x - 5, c.y - 12 * rise, 10, 12 * rise); rect(ctx, C.red, c.x - 5, c.y - 8 * rise, 10, 3 * rise); rect(ctx, '#ffffff', c.x - 5, c.y - 12 * rise, 10, 2);
      ctx.globalAlpha = 1;
    });
    this.clays.forEach((c) => drawClay(ctx, c.x, c.y, c.h, t));
    this.parts.forEach((q) => rect(ctx, q.c, q.x, q.y, 3, 3));
    // player at the bottom
    drawChibi(ctx, W / 2, 262, G.profile, { dir: 'up', scale: 1.4 });
    rect(ctx, '#3b3b46', W / 2 - 2, 236, 4, 12);
    if (this.flash > 0) { ctx.fillStyle = `rgba(255,208,74,${this.flash * 0.9})`; ctx.fillRect(W / 2 - 4, 228, 8, 8); }
    // night
    ctx.fillStyle = 'rgba(6,10,34,0.18)'; ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // crosshair
    if (this.state === 'play' || this.state === 'intro') {
      const x = Math.round(this.cx), y = Math.round(this.cy), col = this.reloading > 0 ? '#ffd04a' : '#ff4a3a';
      rect(ctx, col, x - 10, y - 1, 7, 2); rect(ctx, col, x + 4, y - 1, 7, 2); rect(ctx, col, x - 1, y - 10, 2, 7); rect(ctx, col, x - 1, y + 4, 2, 7); rect(ctx, '#fff', x - 1, y - 1, 2, 2);
    }

    // HUD
    rect(ctx, 'rgba(8,12,34,0.72)', 6, 6, this.mode === 'clay' ? 214 : 190, 18);
    text(ctx, this.mode === 'clay' ? `CLAY ${Math.min(this.launched, CLAYS)}/${CLAYS}   SCORE ${this.score}` : `TIME ${Math.max(0, Math.ceil(this.remaining))}   SCORE ${this.score}`, 12, 18, { size: 7, color: C.gold });
    text(ctx, this.reloading > 0 ? 'RELOADING' : `AMMO ${this.ammo}/${MAG}`, W - 10, 18, { size: 7, color: this.ammo <= 3 ? '#ff7a5a' : C.white, align: 'right' });
    if (this.msgT > 0) text(ctx, this.msg, W / 2, 70, { size: 12, color: this.msg === 'MISS' ? '#ff7a5a' : C.gold, align: 'center' });
    this.btns = [];
    this.btns.push({ x: 6, y: 28, w: 44, h: 14, label: 'MENU', size: 6, act: () => G.go('lobby') });
    const touchUi = inp.mode !== 'mouse' || inp.isTouch;
    if (inp.mode === 'gyro' || (inp.isTouch && inp.mode !== 'phone')) {
      this.btns.push({ x: W - 100, y: H - 70, w: 92, h: 62, label: 'FIRE', size: 11, color: '#a8281d', act: () => this.fire() });
      this.btns.push({ x: W - 100, y: H - 120, w: 92, h: 40, label: 'RELOAD', size: 8, act: () => this.reload() });
      this.btns.push({ x: 8, y: H - 44, w: 82, h: 36, label: 'CENTER', size: 8, act: () => inp.recenter() });
    }
    if (inp.mode !== 'mouse') {
      this.btns.push({ x: 56, y: 28, w: 40, h: 14, label: 'SENS-', size: 6, act: () => inp.setSens(inp.sens / 1.2) });
      this.btns.push({ x: 100, y: 28, w: 40, h: 14, label: 'SENS+', size: 6, act: () => inp.setSens(inp.sens * 1.2) });
      this.btns.push({ x: 144, y: 28, w: 40, h: 14, label: inp.invYaw ? 'X:INV' : 'X:NORM', size: 6, act: () => inp.toggleInvYaw() });
      this.btns.push({ x: 188, y: 28, w: 40, h: 14, label: inp.invPitch ? 'Y:INV' : 'Y:NORM', size: 6, act: () => inp.toggleInvPitch() });
    }
    void touchUi;
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h), size: b.size, color: b.color }));

    if (this.state === 'intro') {
      rect(ctx, 'rgba(6,10,34,0.8)', 0, 0, W, H);
      text(ctx, this.mode === 'clay' ? 'CLAY SHOOTING' : 'SHOOTING RANGE', W / 2, 90, { size: 14, color: C.gold, align: 'center' });
      const lines = inp.mode === 'mouse' && !inp.isTouch
        ? ['MOVE MOUSE TO AIM', 'CLICK TO FIRE   R TO RELOAD']
        : ['TILT YOUR PHONE TO AIM', 'FIRE BUTTON TO SHOOT'];
      lines.forEach((l, i) => text(ctx, l, W / 2, 118 + i * 14, { size: 7, align: 'center' }));
      this.startBtn = { x: W / 2 - 70, y: 160, w: 140, h: 24 };
      button(ctx, inp.isTouch ? 'TAP TO START' : 'START', this.startBtn.x, this.startBtn.y, this.startBtn.w, this.startBtn.h, { hot: inRect(m.x, m.y, this.startBtn.x, this.startBtn.y, 140, 24) });
      if (inp.isTouch || typeof DeviceOrientationEvent !== 'undefined') text(ctx, 'PHONE AS GUN: PRESS PHONE IN THE CAMP', W / 2, 206, { size: 6, color: '#8fa0d0', align: 'center' });
    }
    if (this.state === 'done') {
      rect(ctx, 'rgba(6,10,34,0.82)', 80, 50, 320, 170);
      text(ctx, this.rating(), W / 2, 90, { size: 16, color: C.gold, align: 'center' });
      const acc = this.shots ? Math.round(this.hits / this.shots * 100) : 0;
      text(ctx, this.mode === 'clay' ? `BROKEN ${this.broken}/${CLAYS}` : `HITS ${this.hits}`, W / 2, 118, { size: 8, align: 'center' });
      text(ctx, `SCORE ${this.score}   ACC ${acc}%   BEST STREAK ${this.best}`, W / 2, 134, { size: 7, align: 'center' });
      if (this.newBest) text(ctx, 'NEW PERSONAL BEST!', W / 2, 152, { size: 8, color: '#7ad67a', align: 'center' });
      else text(ctx, 'PERSONAL BEST ' + (G.profile.best[this.mode] || 0), W / 2, 152, { size: 7, color: '#9fb0e0', align: 'center' });
      this.again = { x: 110, y: 172, w: 120, h: 24 }; this.back = { x: 250, y: 172, w: 120, h: 24 };
      button(ctx, 'PLAY AGAIN', this.again.x, this.again.y, 120, 24, { hot: inRect(m.x, m.y, 110, 172, 120, 24) });
      button(ctx, 'BACK TO CAMP', this.back.x, this.back.y, 120, 24, { hot: inRect(m.x, m.y, 250, 172, 120, 24) });
    }
  }

  onDown(x, y) {
    sfx.unlock();
    const inp = this.G.input;
    if (this.state === 'intro') {
      if (inRect(x, y, this.startBtn.x, this.startBtn.y, this.startBtn.w, this.startBtn.h)) {
        const go = () => { this.state = 'play'; this.next = 1.5; inp.recenter(); };
        if (inp.isTouch && !inp.gyroOn && inp.phone.status !== 'connected') inp.enableGyro().then(go); else go();
      }
      const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b && b.label === 'MENU') b.act();
      return;
    }
    if (this.state === 'done') {
      if (inRect(x, y, this.again.x, this.again.y, this.again.w, this.again.h)) { this.state = 'play'; this.reset(); this.state = 'play'; this.next = 1.2; }
      else if (inRect(x, y, this.back.x, this.back.y, this.back.w, this.back.h)) this.G.go('lobby');
      return;
    }
    const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h));
    if (b) { b.act(); return; }
    if (inp.mode === 'mouse') this.fire();
  }
  onKey(k) {
    if (k === 'r') this.reload();
    if (k === ' ') { if (this.state === 'play') this.fire(); else if (this.state === 'intro') { this.state = 'play'; this.next = 1.5; } }
    if (k === 'c') this.G.input.recenter();
    if (k === 'Escape') this.G.go('lobby');
  }
}
