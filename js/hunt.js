import { C, rect, text, button, inRect, drawFire, drawTree, drawChibi } from './art.js';
import { saveProfile } from './save.js';
import { sfx } from './audio.js';

const W = 480, H = 270, MAG = 12, WAVES = 5, PX = 240, PY = 236;
export const AMMO = {
  pierce: { label: 'PIERCE', color: '#6fd0ff', desc: 'HITS EVERYTHING IN A LINE' },
  explosive: { label: 'EXPLOSIVE', color: '#ff7a3a', desc: 'BLAST AROUND THE TAP' },
  frost: { label: 'FROST', color: '#bfe9ff', desc: 'SLOWS MONSTERS' },
};
const TYPES = {
  runner: { hp: 1, speed: 46, r: 10, coins: 1, color: '#d8392b' },
  brute: { hp: 4, speed: 22, r: 16, coins: 3, color: '#7a4fc7' },
};

function drawMonster(ctx, m, t) {
  const r = m.type.r, x = m.x, y = m.y, bob = Math.sin(t * 10 + m.seed) > 0 ? 1 : 0;
  rect(ctx, 'rgba(0,0,0,0.3)', x - r, y + r - 2, r * 2, 4);
  rect(ctx, m.frost > 0 ? '#8fd0ff' : m.type.color, x - r, y - r + bob, r * 2, r * 2 - bob);
  rect(ctx, 'rgba(255,255,255,0.2)', x - r, y - r + bob, r * 2, 3);
  rect(ctx, '#ffe9a8', x - r * 0.55, y - r * 0.3 + bob, r * 0.35, r * 0.4);
  rect(ctx, '#ffe9a8', x + r * 0.2, y - r * 0.3 + bob, r * 0.35, r * 0.4);
  rect(ctx, C.ink, x - r * 0.45, y - r * 0.15 + bob, r * 0.18, r * 0.25);
  rect(ctx, C.ink, x + r * 0.3, y - r * 0.15 + bob, r * 0.18, r * 0.25);
  if (m.type.hp > 1) { rect(ctx, C.ink, x - r, y - r - 5, r * 2, 3); rect(ctx, '#e0453a', x - r, y - r - 5, r * 2 * m.hp / m.type.hp, 3); }
}

export class Hunt {
  constructor(G) { this.G = G; }
  enter() {
    const p = this.G.profile;
    this.state = 'intro';
    this.hp = 5; this.wave = 0; this.mons = []; this.parts = []; this.rings = []; this.kills = 0; this.score = 0;
    this.ammo = MAG; this.reloading = 0; this.spawnLeft = 0; this.spawnT = 0; this.banner = 0; this.shake = 0; this.flash = 0;
    this.special = p.loadout !== 'standard' && p.ammo[p.loadout] > 0 ? p.loadout : 'standard';
    this.loot = { coins: 0, powder: 0, lead: 0, core: 0 };
    this.cx = W / 2; this.cy = 120;
    this.G.ctx.canvas.style.cursor = 'none';
  }
  exit() { this.G.ctx.canvas.style.cursor = ''; }

  nextWave() {
    this.wave++;
    this.spawnLeft = 5 + this.wave * 3; this.spawnT = 1.2; this.banner = 2.2;
  }

  update(dt) {
    const inp = this.G.input;
    this.cx = inp.pointer.x; this.cy = inp.pointer.y;
    if (this.reloading > 0) { this.reloading -= dt; if (this.reloading <= 0) { this.reloading = 0; this.ammo = MAG; } }
    this.shake = Math.max(0, this.shake - dt * 14); this.flash = Math.max(0, this.flash - dt * 6); this.banner = Math.max(0, this.banner - dt);
    this.parts = this.parts.filter((q) => { q.vy += 240 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; return q.life > 0; });
    this.rings = this.rings.filter((q) => { q.age += dt; return q.age < 0.3; });
    if (this.state !== 'play') return;

    if (this.wave === 0) this.nextWave();
    if (this.spawnLeft > 0) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnLeft--; this.spawnT = Math.max(0.35, 1.0 - this.wave * 0.12);
        const brute = Math.random() < 0.12 + this.wave * 0.04;
        const type = brute ? TYPES.brute : TYPES.runner;
        this.mons.push({ type, hp: type.hp, x: 30 + Math.random() * (W - 60), y: -12, frost: 0, seed: Math.random() * 9, hitT: 0 });
      }
    }
    for (const m of this.mons) {
      m.frost = Math.max(0, m.frost - dt); m.hitT = Math.max(0, m.hitT - dt);
      const k = m.frost > 0 ? 0.35 : 1, dx = PX - m.x, dy = PY - 12 - m.y, l = Math.hypot(dx, dy) || 1;
      m.x += dx / l * m.type.speed * k * dt; m.y += dy / l * m.type.speed * k * dt;
      if (l < 18) { m.dead = true; m.reached = true; }
    }
    for (const m of this.mons.filter((q) => q.reached)) { this.hp--; this.shake = 6; sfx.empty(); }
    this.mons = this.mons.filter((m) => !m.dead);
    if (this.hp <= 0) return this.finish(false);
    if (this.spawnLeft === 0 && this.mons.length === 0 && this.banner <= 0) {
      if (this.wave >= WAVES) this.finish(true); else this.nextWave();
    }
  }

  damage(m, n) {
    m.hp -= n; m.hitT = 0.12;
    if (m.hp > 0) return;
    m.dead = true; this.kills++; this.score += m.type.coins * 5;
    this.loot.coins += m.type.coins;
    const r = Math.random();
    if (m.type === TYPES.brute) { if (r < 0.6) this.loot.core++; } else if (r < 0.35) this.loot.powder++; else if (r < 0.6) this.loot.lead++; else if (r < 0.68) this.loot.core++;
    for (let i = 0; i < 8; i++) this.parts.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 110, vy: -Math.random() * 90, life: 0.5, c: m.type.color });
  }

  fire(x, y) {
    if (this.reloading > 0) return;
    if (this.ammo <= 0) { sfx.empty(); this.reload(); return; }
    this.ammo--; this.shake = Math.max(this.shake, 2); this.flash = 1; sfx.shot();
    const p = this.G.profile;
    let kind = 'standard';
    if (this.special !== 'standard' && p.ammo[this.special] > 0) { kind = this.special; p.ammo[kind]--; }
    const near = (m, px, py, pad = 0) => Math.hypot(px - m.x, py - m.y) < m.type.r + pad;
    let hit = false;
    if (kind === 'explosive') {
      this.rings.push({ x, y, age: 0, r: 34, c: '#ff9a2e' });
      for (const m of this.mons) if (near(m, x, y, 34)) { this.damage(m, 3); hit = true; }
    } else if (kind === 'pierce') {
      const dx = x - PX, dy = y - PY, l = Math.hypot(dx, dy) || 1;
      this.rings.push({ x, y, age: 0, r: 10, c: '#6fd0ff', line: true });
      for (const m of this.mons) {
        const t = ((m.x - PX) * dx + (m.y - PY) * dy) / (l * l);
        const px = PX + dx * t, py = PY + dy * t;
        if (t > 0 && Math.hypot(m.x - px, m.y - py) < m.type.r + 4) { this.damage(m, 2); hit = true; }
      }
    } else {
      const m = this.mons.filter((q) => near(q, x, y, 5)).sort((a, b) => b.y - a.y)[0];
      if (m) { this.damage(m, 1); hit = true; }
      if (kind === 'frost') {
        this.rings.push({ x, y, age: 0, r: 30, c: '#bfe9ff' });
        for (const q of this.mons) if (near(q, x, y, 30)) { q.frost = 3; this.damage(q, 1); hit = true; }
      }
    }
    if (hit) sfx.hit();
    if (this.ammo <= 0) this.reload();
  }
  reload() { if (this.reloading > 0 || this.ammo >= MAG) return; this.reloading = 1.4; sfx.reload(); }

  finish(won) {
    this.state = 'done'; this.won = won;
    const p = this.G.profile, bonus = won ? 20 : 0;
    this.loot.coins += bonus;
    p.coins += this.loot.coins; p.mats.powder += this.loot.powder; p.mats.lead += this.loot.lead; p.mats.core += this.loot.core;
    this.newBest = this.wave > (p.best.hunt || 0) || (won && (p.best.hunt || 0) < WAVES + 1);
    p.best.hunt = Math.max(p.best.hunt || 0, won ? WAVES + 1 : this.wave);
    if (p.loadout !== 'standard' && p.ammo[p.loadout] <= 0) p.loadout = 'standard';
    saveProfile(p);
    if (won) sfx.win();
  }

  draw(ctx) {
    const G = this.G, t = G.t, m0 = G.input.pointer, p = G.profile;
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    rect(ctx, C.grass, 0, 0, W, H);
    for (let i = 0; i < 70; i++) rect(ctx, i % 3 ? C.grass2 : C.grass3, (i * 83) % W, (i * 47) % H, 3, 2);
    [[20, 40], [450, 50], [60, 120], [430, 130]].forEach(([x, y]) => drawTree(ctx, x, y, 1.1));
    rect(ctx, '#2d2a22', 0, 244, W, 26);
    drawFire(ctx, 170, 250, t, 1); drawFire(ctx, 310, 250, t, 1);
    this.mons.slice().sort((a, b) => a.y - b.y).forEach((m) => drawMonster(ctx, m, t));
    this.parts.forEach((q) => rect(ctx, q.c, q.x, q.y, 3, 3));
    this.rings.forEach((q) => {
      ctx.strokeStyle = q.c; ctx.globalAlpha = 1 - q.age / 0.3; ctx.lineWidth = 2;
      if (q.line) { ctx.beginPath(); ctx.moveTo(PX, PY - 20); ctx.lineTo(q.x + (q.x - PX) * 3, q.y + (q.y - PY) * 3); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.4 + q.age / 0.3 * 0.6), 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1;
    });
    drawChibi(ctx, PX, PY + 20, p, { dir: 'up', scale: 1.4 });
    if (this.flash > 0) { ctx.fillStyle = `rgba(255,208,74,${this.flash})`; ctx.fillRect(PX - 4, PY - 6, 8, 8); }
    ctx.fillStyle = 'rgba(6,10,34,0.2)'; ctx.fillRect(0, 0, W, H);
    ctx.restore();

    if (this.state === 'play' || this.state === 'intro') {
      const x = Math.round(this.cx), y = Math.round(this.cy), col = this.reloading > 0 ? '#ffd04a' : '#ff4a3a';
      rect(ctx, col, x - 10, y - 1, 7, 2); rect(ctx, col, x + 4, y - 1, 7, 2); rect(ctx, col, x - 1, y - 10, 2, 7); rect(ctx, col, x - 1, y + 4, 2, 7); rect(ctx, '#fff', x - 1, y - 1, 2, 2);
    }
    // HUD
    rect(ctx, 'rgba(8,12,34,0.72)', 6, 6, 232, 18);
    for (let i = 0; i < 5; i++) rect(ctx, i < this.hp ? '#e0453a' : '#3a2230', 12 + i * 12, 10, 9, 9);
    text(ctx, `WAVE ${Math.max(1, this.wave)}/${WAVES}  KILLS ${this.kills}`, 80, 18, { size: 6, color: C.gold });
    const sp = this.special !== 'standard' && p.ammo[this.special] > 0;
    text(ctx, this.reloading > 0 ? 'RELOADING' : `AMMO ${this.ammo}/${MAG}`, W - 10, 18, { size: 7, color: this.ammo <= 3 ? '#ff7a5a' : C.white, align: 'right' });
    text(ctx, sp ? `${AMMO[this.special].label} x${p.ammo[this.special]}` : 'STANDARD', W - 10, 32, { size: 6, color: sp ? AMMO[this.special].color : '#9fb0e0', align: 'right' });
    this.btns = [{ x: 6, y: 28, w: 44, h: 14, label: 'MENU', size: 6, act: () => G.go('lobby') }, { x: W - 70, y: H - 30, w: 64, h: 22, label: 'RELOAD', size: 7, act: () => this.reload() }];
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m0.x, m0.y, b.x, b.y, b.w, b.h), size: b.size }));
    if (this.banner > 0 && this.state === 'play') text(ctx, 'WAVE ' + this.wave, W / 2, 90, { size: 16, color: C.gold, align: 'center' });

    if (this.state === 'intro') {
      rect(ctx, 'rgba(6,10,34,0.82)', 0, 0, W, H);
      text(ctx, 'MONSTER HUNT', W / 2, 80, { size: 14, color: C.gold, align: 'center' });
      text(ctx, 'STOP THE MONSTERS BEFORE THEY REACH THE CAMP', W / 2, 106, { size: 6, align: 'center' });
      text(ctx, G.input.isTouch ? 'TAP A MONSTER TO SHOOT' : 'CLICK TO SHOOT   R TO RELOAD', W / 2, 120, { size: 6, align: 'center' });
      const lo = this.special !== 'standard' ? `${AMMO[this.special].label} x${p.ammo[this.special]}: ${AMMO[this.special].desc}` : 'STANDARD AMMO (CRAFT MORE AT THE BENCH)';
      text(ctx, 'AMMO: ' + lo, W / 2, 140, { size: 6, color: '#9fb0e0', align: 'center' });
      this.startBtn = { x: W / 2 - 70, y: 160, w: 140, h: 24 };
      button(ctx, 'START', this.startBtn.x, this.startBtn.y, 140, 24, { hot: inRect(m0.x, m0.y, this.startBtn.x, this.startBtn.y, 140, 24) });
    }
    if (this.state === 'done') {
      rect(ctx, 'rgba(6,10,34,0.86)', 70, 40, 340, 190);
      text(ctx, this.won ? 'CAMP SAVED!' : 'OVERRUN', W / 2, 76, { size: 16, color: this.won ? C.gold : '#ff7a5a', align: 'center' });
      text(ctx, `WAVE ${Math.min(this.wave, WAVES)}/${WAVES}   KILLS ${this.kills}`, W / 2, 100, { size: 7, align: 'center' });
      const l = this.loot;
      text(ctx, `LOOT: ${l.coins} COINS  ${l.powder} POWDER  ${l.lead} LEAD  ${l.core} CORE`, W / 2, 122, { size: 6, color: C.gold, align: 'center' });
      if (this.newBest) text(ctx, 'NEW BEST!', W / 2, 140, { size: 8, color: '#7ad67a', align: 'center' });
      this.again = { x: 100, y: 164, w: 130, h: 24 }; this.back = { x: 250, y: 164, w: 130, h: 24 };
      button(ctx, 'HUNT AGAIN', 100, 164, 130, 24, { hot: inRect(m0.x, m0.y, 100, 164, 130, 24) });
      button(ctx, 'BACK TO CAMP', 250, 164, 130, 24, { hot: inRect(m0.x, m0.y, 250, 164, 130, 24) });
    }
  }

  onDown(x, y) {
    sfx.unlock();
    if (this.state === 'intro') {
      if (inRect(x, y, this.startBtn.x, this.startBtn.y, 140, 24)) { this.state = 'play'; return; }
      const b = this.btns.find((q) => q.label === 'MENU' && inRect(x, y, q.x, q.y, q.w, q.h)); if (b) b.act();
      return;
    }
    if (this.state === 'done') {
      if (inRect(x, y, this.again.x, this.again.y, 130, 24)) this.G.go('hunt');
      else if (inRect(x, y, this.back.x, this.back.y, 130, 24)) this.G.go('lobby');
      return;
    }
    const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h));
    if (b) { b.act(); return; }
    this.fire(x, y);
  }
  onKey(k) { if (k === 'r') this.reload(); if (k === 'Escape') this.G.go('lobby'); }
}
