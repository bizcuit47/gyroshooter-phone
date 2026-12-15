import { C, rect, text, button, inRect, drawFire, drawTent, drawTree, drawChibi, drawClay } from './art.js';
import { Cloud } from './cloud.js';
import { HAIR_COLORS, SKINS, OUTFITS, HAIR_STYLES, HATS, defaultProfile, saveProfile } from './save.js';
import { sfx } from './audio.js';
import { CHARACTERS } from './items.js';
import { drawHero } from './sprite.js';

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
    if (Cloud.status === 'out') this.btns.push({ label: 'SIGN IN WITH GOOGLE', x: 140, y: 156, w: 200, h: 18, act: () => Cloud.signIn() });
    if (Cloud.status === 'in') this.btns.push({ label: 'SIGN OUT', x: 196, y: 168, w: 88, h: 14, size: 6, act: () => { Cloud.signOut(); } });
    const m = G.input.pointer;
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h), size: b.size }));
    if (Cloud.status === 'in') text(ctx, 'CLOUD: ' + ((Cloud.user && Cloud.user.email) || '').toUpperCase().slice(0, 28), W / 2, 156, { size: 6, color: '#7ad67a', align: 'center' });
    if (Cloud.status === 'loading') text(ctx, 'CONNECTING TO CLOUD...', W / 2, 166, { size: 6, color: '#9fb0e0', align: 'center' });
    if (Cloud.status === 'error') text(ctx, 'CLOUD OFFLINE: ' + Cloud.error.toUpperCase(), W / 2, 166, { size: 5, color: '#ff7a5a', align: 'center' });
    text(ctx, Cloud.status === 'in' ? 'PROGRESS SAVES TO YOUR GOOGLE ACCOUNT' : 'GUEST PROGRESS SAVES IN THIS BROWSER', W / 2, H - 8, { size: 6, color: '#6f7fae', align: 'center' });
  }
  onDown(x, y) { sfx.unlock(); const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b) { sfx.click(); b.act(); } }
}

// ---------------------------------------------------------------- Creator: pick a character
const hubBg = new Image(); hubBg.src = 'assets/hub.jpg';
export class Creator {
  constructor(G) { this.G = G; }
  enter() { this.walk = 0; this.idx = Math.max(0, CHARACTERS.findIndex((c) => c.id === this.G.profile.char)); }
  update(dt) { this.walk += dt; }
  pick(i) { this.idx = (i + CHARACTERS.length) % CHARACTERS.length; this.G.profile.char = CHARACTERS[this.idx].id; sfx.click(); }
  draw(ctx) {
    const G = this.G, t = G.t, p = G.profile, m = G.input.pointer, c = CHARACTERS[this.idx];
    ctx.fillStyle = '#07080d'; ctx.fillRect(0, 0, W, H);
    if (hubBg.complete && hubBg.naturalWidth) { ctx.save(); ctx.globalAlpha = 0.35; ctx.drawImage(hubBg, -120 + Math.sin(t * 0.2) * 20, -60, 720, 405); ctx.restore(); }
    ctx.fillStyle = 'rgba(7,8,13,0.55)'; ctx.fillRect(0, 0, W, H);
    text(ctx, 'CHOOSE YOUR CHARACTER', W / 2, 22, { size: 10, color: C.gold, align: 'center' });
    const g = ctx.createRadialGradient(150, 200, 4, 150, 200, 90); g.addColorStop(0, 'rgba(255,140,60,0.35)'); g.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = g; ctx.fillRect(40, 90, 220, 160);
    drawHero(ctx, 150, 214, { char: c.id, h: 170, walk: this.walk, dir: Math.floor(this.walk / 3) % 2 ? 'up' : 'down', faceRight: Math.floor(this.walk / 6) % 2 === 1 });
    this.btns = [];
    this.btns.push({ x: 40, y: 130, w: 24, h: 30, label: '<', act: () => this.pick(this.idx - 1) });
    this.btns.push({ x: 236, y: 130, w: 24, h: 30, label: '>', act: () => this.pick(this.idx + 1) });
    // info panel
    ctx.fillStyle = 'rgba(20,18,30,0.85)'; ctx.fillRect(282, 40, 188, 132);
    text(ctx, c.name, 376, 62, { size: 9, color: C.gold, align: 'center' });
    text(ctx, 'PASSIVE', 376, 80, { size: 5, color: '#9fb0e0', align: 'center' });
    text(ctx, c.passive, 376, 92, { size: 7, color: '#9fe0a0', align: 'center' });
    text(ctx, 'NAME', 376, 116, { size: 5, color: '#9fb0e0', align: 'center' });
    text(ctx, p.name, 376, 130, { size: 8, align: 'center' });
    this.btns.push({ x: 334, y: 140, w: 84, h: 16, label: 'CHANGE NAME', size: 5, act: () => { const n = (window.prompt('Name (max 12)', p.name) || '').trim().toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 12); if (n) p.name = n; } });
    // roster strip
    CHARACTERS.forEach((q, i) => {
      const x = 290 + i * 36, y = 182, sel = i === this.idx, hot = inRect(m.x, m.y, x, y, 32, 40);
      ctx.fillStyle = sel ? '#3a3050' : hot ? '#2a2838' : '#1c1b26'; ctx.fillRect(x, y, 32, 40);
      ctx.strokeStyle = sel ? '#ffd04a' : '#3a3846'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, 31, 39);
      drawHero(ctx, x + 16, y + 38, { char: q.id, h: 36, shadow: false });
      this.btns.push({ x, y, w: 32, h: 40, act: () => this.pick(i), icon: true });
    });
    this.btns.push({ x: 360, y: 232, w: 100, h: 28, label: 'START', act: () => { saveProfile(p); G.hasSavedProfile = true; G.go('lobby'); } });
    this.btns.filter((b) => !b.icon).forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h), size: b.size || 8 }));
  }
  onKey(k) { if (k === 'ArrowLeft' || k === 'a') this.pick(this.idx - 1); if (k === 'ArrowRight' || k === 'd') this.pick(this.idx + 1); }
  onDown(x, y) { sfx.unlock(); const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b) b.act(); }
}

// ---------------------------------------------------------------- Shooting (Clay + Range)
const K = 4.6;                        // screen pixels per degree of aim
const CLAYS = 25, MAG = 12;

export class Shoot {
  constructor(G) { this.G = G; }
  enter(opts) {
    this.mode = opts.mode || 'clay';
    this.state = 'intro';
    this.G.ctx.canvas.style.cursor = 'none';
    this.reset();
    this.G.input.onPhoneEvent = (t) => { if (t === 'f') this.fire(); else if (t === 'r') this.reload(); else if (t === 'c') this.G.input.recenter(); };
  }
  exit() { this.G.input.onPhoneEvent = null; this.G.ctx.canvas.style.cursor = ''; }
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
    this.cx = inp.pointer.x; this.cy = inp.pointer.y;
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
    this.btns.push({ x: W - 70, y: H - 30, w: 64, h: 22, label: 'RELOAD', size: 7, act: () => this.reload() });

    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h), size: b.size, color: b.color }));

    if (this.state === 'intro') {
      rect(ctx, 'rgba(6,10,34,0.8)', 0, 0, W, H);
      text(ctx, this.mode === 'clay' ? 'CLAY SHOOTING' : 'SHOOTING RANGE', W / 2, 90, { size: 14, color: C.gold, align: 'center' });
      const lines = inp.isTouch ? ['TAP THE SCREEN WHERE YOU WANT TO SHOOT', 'AUTO RELOAD WHEN EMPTY'] : ['AIM WITH THE MOUSE', 'CLICK TO FIRE   R TO RELOAD'];
      lines.forEach((l, i) => text(ctx, l, W / 2, 118 + i * 14, { size: 7, align: 'center' }));
      this.startBtn = { x: W / 2 - 70, y: 160, w: 140, h: 24 };
      button(ctx, inp.isTouch ? 'TAP TO START' : 'START', this.startBtn.x, this.startBtn.y, this.startBtn.w, this.startBtn.h, { hot: inRect(m.x, m.y, this.startBtn.x, this.startBtn.y, 140, 24) });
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
      if (inRect(x, y, this.startBtn.x, this.startBtn.y, this.startBtn.w, this.startBtn.h)) { this.state = 'play'; this.next = 1.5; return; }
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
    this.cx = x; this.cy = y;   // a tap aims and shoots at the same spot
    this.fire();
  }
  onKey(k) {
    if (k === 'r') this.reload();
    if (k === ' ') { if (this.state === 'play') this.fire(); else if (this.state === 'intro') { this.state = 'play'; this.next = 1.5; } }
    if (k === 'Escape') this.G.go('lobby');
  }
}
