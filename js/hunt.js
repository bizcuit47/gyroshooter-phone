import { C, rect, text, button, inRect, drawFire, drawTree, drawChibi } from './art.js';
import { saveProfile } from './save.js';
import { sfx } from './audio.js';
import { SKILLS } from './skills.js';

const W = 480, H = 270, MAG = 12, WAVES = 5, PX = 240, PY = 236;
export const BUFFS = [
  { id: 'vital', label: 'VITALITY', desc: '+1 MAX HP', apply: (h) => { h.B.hpMax++; h.hp++; } },
  { id: 'steady', label: 'STEADY AIM', desc: 'BIGGER HIT AREA', apply: (h) => { h.B.pad += 4; } },
  { id: 'quick', label: 'QUICK HANDS', desc: 'FASTER RELOAD', apply: (h) => { h.B.reload = Math.min(0.9, h.B.reload + 0.5); } },
  { id: 'drum', label: 'EXTENDED MAG', desc: '+6 AMMO PER MAG', apply: (h) => { h.B.mag += 6; h.ammo += 6; } },
  { id: 'lucky', label: 'LUCKY', desc: '+50% COINS', apply: (h) => { h.B.coin += 0.5; } },
  { id: 'cool', label: 'COOL HEAD', desc: 'SKILLS -25% COOLDOWN', apply: (h) => { h.B.cd = Math.min(0.6, h.B.cd + 0.25); } },
  { id: 'power', label: 'HOLLOW POINT', desc: '+1 SHOT DAMAGE', apply: (h) => { h.B.dmg++; } },
];

export const AMMO = {
  pierce: { label: 'PIERCE', color: '#6fd0ff', desc: 'HITS EVERYTHING IN A LINE' },
  explosive: { label: 'EXPLOSIVE', color: '#ff7a3a', desc: 'BLAST AROUND THE TAP' },
  frost: { label: 'FROST', color: '#bfe9ff', desc: 'SLOWS MONSTERS' },
};
const TYPES = {
  runner: { hp: 1, speed: 46, r: 10, coins: 1, color: '#d8392b' },
  brute: { hp: 4, speed: 22, r: 16, coins: 3, color: '#7a4fc7' },
  boss: { hp: 30, speed: 14, r: 24, coins: 20, color: '#b3361f' },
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
  enter(opts = {}) {
    const p = this.G.profile;
    this.tower = !!opts.tower;
    this.dungeon = !!opts.dungeon;
    this.tier = opts.tier || 1;
    this.B = { hpMax: 0, pad: 0, reload: 0, mag: 0, coin: 0, cd: 0, dmg: 0 };
    this.room = 0; this.buffNames = []; this.choices = [];
    if (this.dungeon) {
      const pick = () => (Math.random() < 0.5 ? 'swarm' : 'ambush');
      this.rooms = ['fight', pick(), 'treasure', pick(), 'treasure', 'boss'];
      this.floor = this.roomFloor();
    } else this.floor = opts.floor || (this.tower ? p.tower.best + 1 : 0);
    this.cd = { focus: 0, blast: 0, shield: 0, pulse: 0 }; this.focusT = 0; this.shieldT = 0; this.blastReady = false;
    this.state = 'intro';
    this.hp = this.hpMax; this.wave = 0; this.mons = []; this.parts = []; this.rings = []; this.kills = 0; this.score = 0;
    this.ammo = this.mag; this.reloading = 0; this.spawnLeft = 0; this.spawnT = 0; this.banner = 0; this.shake = 0; this.flash = 0;
    this.special = p.loadout !== 'standard' && p.ammo[p.loadout] > 0 ? p.loadout : 'standard';
    this.loot = { coins: 0, powder: 0, lead: 0, core: 0 };
    this.cx = W / 2; this.cy = 120;
    this.G.ctx.canvas.style.cursor = 'none';
  }
  exit() { this.G.ctx.canvas.style.cursor = ''; }

  get mag() { return MAG + this.B.mag; }
  get hpMax() { return 5 + this.B.hpMax; }
  roomFloor() { return 4 + this.tier * 8 + this.room * 2; }

  roomType() { return this.rooms[this.room]; }

  roomClear() {
    this.commitLoot();
    if (this.roomType() === 'boss') return this.finish(true);
    this.nextRoom(1);
  }

  nextRoom(heal) {
    this.room++; this.floor = this.roomFloor(); this.wave = 0; this.mons = []; this.rings = []; this.state = 'play';
    this.hp = Math.min(this.hpMax, this.hp + heal); this.ammo = this.mag; this.reloading = 0; this.banner = 0;
  }

  openPick() {
    const pool = BUFFS.filter((b) => b.id !== 'vital' || this.B.hpMax < 3).sort(() => Math.random() - 0.5);
    this.choices = pool.slice(0, 3);
    this.hp = Math.min(this.hpMax, this.hp + 2);
    this.state = 'pick';
  }

  choose(b) {
    b.apply(this); this.buffNames.push(b.label); sfx.hit();
    this.nextRoom(0);
  }

  floorCfg(f) {
    const boss = f % 10 === 0, elite = !boss && f % 5 === 0;
    return { boss, elite, count: Math.min(60, 6 + Math.floor(f * 0.9) + (elite ? 6 : 0)), brute: Math.min(0.6, 0.08 + f * 0.012 + (elite ? 0.2 : 0)), mult: Math.min(2.2, 1 + f * 0.012), gap: Math.max(0.3, 1.0 - f * 0.01) };
  }

  nextWave() {
    this.wave++;
    if (this.dungeon) {
      const type = this.roomType();
      if (type === 'treasure') { this.cfg = null; this.openPick(); return; }
      const c = this.cfg = this.floorCfg(this.floor);
      if (type === 'swarm') { c.count = Math.round(c.count * 1.6); c.brute = 0; c.mult += 0.25; c.gap = 0.32; }
      if (type === 'ambush') { c.count = Math.round(c.count * 0.6); c.brute = 0.65; }
      c.boss = type === 'boss'; c.elite = false;
      this.spawnLeft = c.count; this.spawnT = 1.2; this.banner = 2.2; this.bossPending = c.boss;
      return;
    }
    if (this.tower) {
      const c = this.cfg = this.floorCfg(this.floor);
      this.spawnLeft = c.count; this.spawnT = 1.2; this.banner = 2.2; this.bossPending = c.boss;
      return;
    }
    this.cfg = null;
    this.spawnLeft = 5 + this.wave * 3; this.spawnT = 1.2; this.banner = 2.2;
  }

  useSkill(id) {
    const p = this.G.profile, s = SKILLS.find((q) => q.id === id), lv = p.skills[id];
    if (this.state !== 'play' || !lv || this.cd[id] > 0) return;
    this.cd[id] = s.cd(lv) * (1 - this.B.cd);
    if (id === 'focus') this.focusT = s.dur(lv);
    if (id === 'blast') this.blastReady = true;
    if (id === 'shield') this.shieldT = s.dur(lv);
    if (id === 'pulse') {
      for (const m of this.mons) { m.stun = s.dur(lv); m.y = Math.max(-12, m.y - 40); }
      this.rings.push({ x: PX, y: PY - 10, age: 0, r: 220, c: s.color });
    }
    sfx.hit();
  }

  update(dt) {
    const inp = this.G.input;
    this.cx = inp.pointer.x; this.cy = inp.pointer.y;
    if (this.reloading > 0) { this.reloading -= dt; if (this.reloading <= 0) { this.reloading = 0; this.ammo = this.mag; } }
    this.shake = Math.max(0, this.shake - dt * 14); this.flash = Math.max(0, this.flash - dt * 6); this.banner = Math.max(0, this.banner - dt);
    this.parts = this.parts.filter((q) => { q.vy += 240 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; return q.life > 0; });
    this.rings = this.rings.filter((q) => { q.age += dt; return q.age < 0.3; });
    if (this.state !== 'play') return;
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    this.focusT = Math.max(0, this.focusT - dt); this.shieldT = Math.max(0, this.shieldT - dt);

    if (this.wave === 0) { this.nextWave(); if (this.state !== 'play') return; }
    if (this.bossPending && this.banner <= 0.6) {
      this.bossPending = false;
      this.mons.push({ type: { ...TYPES.boss, hp: 30 + this.floor * 2 }, hp: 30 + this.floor * 2, x: W / 2, y: -20, frost: 0, stun: 0, seed: 1, hitT: 0, mult: 1 });
    }
    if (this.spawnLeft > 0) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        const c = this.cfg;
        this.spawnLeft--; this.spawnT = c ? c.gap : Math.max(0.35, 1.0 - this.wave * 0.12);
        const brute = Math.random() < (c ? c.brute : 0.12 + this.wave * 0.04);
        const type = brute ? TYPES.brute : TYPES.runner;
        const hp = brute && c ? type.hp + Math.floor(this.floor / 15) : type.hp;
        this.mons.push({ type, hp, x: 30 + Math.random() * (W - 60), y: -12, frost: 0, stun: 0, seed: Math.random() * 9, hitT: 0, mult: c ? c.mult : 1 });
      }
    }
    for (const m of this.mons) {
      m.frost = Math.max(0, m.frost - dt); m.hitT = Math.max(0, m.hitT - dt);
      if (m.stun > 0) { m.stun -= dt; continue; }
      const k = (m.frost > 0 ? 0.35 : 1) * (this.focusT > 0 ? 0.4 : 1) * (m.mult || 1), dx = PX - m.x, dy = PY - 12 - m.y, l = Math.hypot(dx, dy) || 1;
      m.x += dx / l * m.type.speed * k * dt; m.y += dy / l * m.type.speed * k * dt;
      if (l < 18) { m.dead = true; m.reached = true; }
    }
    for (const m of this.mons.filter((q) => q.reached)) { if (this.shieldT > 0) { sfx.click(); continue; } this.hp -= m.type === TYPES.boss || m.type.r > 20 ? 2 : 1; this.shake = 6; sfx.empty(); }
    this.mons = this.mons.filter((m) => !m.dead);
    if (this.hp <= 0) return this.finish(false);
    if (this.spawnLeft === 0 && this.mons.length === 0 && this.banner <= 0) {
      if (this.dungeon) this.roomClear();
      else if (this.tower) this.floorClear();
      else if (this.wave >= WAVES) this.finish(true); else this.nextWave();
    }
  }

  damage(m, n) {
    m.hp -= n; m.hitT = 0.12;
    if (m.hp > 0) return;
    m.dead = true; this.kills++; this.score += m.type.coins * 5;
    this.loot.coins += Math.round(m.type.coins * (1 + this.B.coin));
    if (m.type.r > 20) { this.loot.core += 3; this.loot.powder += 3; this.loot.lead += 3; }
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
    if (this.blastReady) { kind = 'explosive'; this.blastReady = false; }
    else if (this.special !== 'standard' && p.ammo[this.special] > 0) { kind = this.special; p.ammo[kind]--; }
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
      const m = this.mons.filter((q) => near(q, x, y, 5 + this.B.pad)).sort((a, b) => b.y - a.y)[0];
      if (m) { this.damage(m, 1 + this.B.dmg); hit = true; }
      if (kind === 'frost') {
        this.rings.push({ x, y, age: 0, r: 30, c: '#bfe9ff' });
        for (const q of this.mons) if (near(q, x, y, 30)) { q.frost = 3; this.damage(q, 1); hit = true; }
      }
    }
    if (hit) sfx.hit();
    if (this.ammo <= 0) this.reload();
  }
  reload() { if (this.reloading > 0 || this.ammo >= this.mag) return; this.reloading = 1.4 - this.B.reload; sfx.reload(); }

  commitLoot() {
    const p = this.G.profile, l = this.loot;
    p.coins += l.coins; p.mats.powder += l.powder; p.mats.lead += l.lead; p.mats.core += l.core;
    this.lastLoot = { ...l };
    this.loot = { coins: 0, powder: 0, lead: 0, core: 0 };
  }

  floorClear() {
    const p = this.G.profile;
    this.loot.coins += 4 + Math.floor(this.floor / 2);
    this.commitLoot();
    p.tower.best = Math.max(p.tower.best, this.floor);
    if (p.loadout !== 'standard' && p.ammo[p.loadout] <= 0) p.loadout = 'standard';
    saveProfile(p);
    this.state = 'floor'; sfx.win();
  }

  nextFloor() {
    this.floor++; this.state = 'play'; this.wave = 0; this.mons = []; this.rings = []; this.hp = Math.min(this.hpMax, this.hp + 1); this.ammo = this.mag; this.reloading = 0;
  }

  finish(won) {
    this.state = 'done'; this.won = won;
    const p = this.G.profile, bonus = won && !this.tower && !this.dungeon ? 20 : 0;
    this.loot.coins += bonus;
    if (this.dungeon && won) {
      const t = this.tier, kinds = ['pierce', 'explosive', 'frost'], k = kinds[Math.floor(Math.random() * 3)];
      this.loot.coins += 40 + 30 * t; this.loot.powder += 3 + t; this.loot.lead += 3 + t; this.loot.core += 2 + t;
      p.ammo[k] += 10; this.chestAmmo = k;
      p.dungeon.cleared = Math.max(p.dungeon.cleared, t);
    }
    this.commitLoot();
    if (!this.tower && !this.dungeon) {
      this.newBest = this.wave > (p.best.hunt || 0) || (won && (p.best.hunt || 0) < WAVES + 1);
      p.best.hunt = Math.max(p.best.hunt || 0, won ? WAVES + 1 : this.wave);
    }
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
    if (this.shieldT > 0) { ctx.strokeStyle = '#7ad67a'; ctx.lineWidth = 2; ctx.globalAlpha = 0.5 + Math.sin(t * 8) * 0.3; ctx.beginPath(); ctx.arc(PX, PY + 6, 26, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    if (this.focusT > 0) { ctx.fillStyle = 'rgba(120,180,255,0.12)'; ctx.fillRect(0, 0, W, H); }
    if (this.flash > 0) { ctx.fillStyle = `rgba(255,208,74,${this.flash})`; ctx.fillRect(PX - 4, PY - 6, 8, 8); }
    ctx.fillStyle = 'rgba(6,10,34,0.2)'; ctx.fillRect(0, 0, W, H);
    ctx.restore();

    if (this.state === 'play' || this.state === 'intro') {
      const x = Math.round(this.cx), y = Math.round(this.cy), col = this.reloading > 0 ? '#ffd04a' : '#ff4a3a';
      rect(ctx, col, x - 10, y - 1, 7, 2); rect(ctx, col, x + 4, y - 1, 7, 2); rect(ctx, col, x - 1, y - 10, 2, 7); rect(ctx, col, x - 1, y + 4, 2, 7); rect(ctx, '#fff', x - 1, y - 1, 2, 2);
    }
    // HUD
    rect(ctx, 'rgba(8,12,34,0.72)', 6, 6, 232, 18);
    for (let i = 0; i < this.hpMax; i++) rect(ctx, i < this.hp ? '#e0453a' : '#3a2230', 12 + i * (this.hpMax > 6 ? 9 : 12), 10, 7, 9);
    text(ctx, this.dungeon ? `DUNGEON T${this.tier}  ROOM ${this.room + 1}/${this.rooms.length}  KILLS ${this.kills}` : this.tower ? `FLOOR ${this.floor}/100  KILLS ${this.kills}` : `WAVE ${Math.max(1, this.wave)}/${WAVES}  KILLS ${this.kills}`, 80, 18, { size: 6, color: C.gold });
    const sp = this.special !== 'standard' && p.ammo[this.special] > 0;
    text(ctx, this.reloading > 0 ? 'RELOADING' : `AMMO ${this.ammo}/${this.mag}`, W - 10, 18, { size: 7, color: this.ammo <= 3 ? '#ff7a5a' : C.white, align: 'right' });
    text(ctx, sp ? `${AMMO[this.special].label} x${p.ammo[this.special]}` : 'STANDARD', W - 10, 32, { size: 6, color: sp ? AMMO[this.special].color : '#9fb0e0', align: 'right' });
    this.btns = [{ x: 6, y: 28, w: 44, h: 14, label: 'MENU', size: 6, act: () => G.go('lobby') }, { x: W - 70, y: H - 30, w: 64, h: 22, label: 'RELOAD', size: 7, act: () => this.reload() }];
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m0.x, m0.y, b.x, b.y, b.w, b.h), size: b.size }));
    this.skillBtns = [];
    SKILLS.forEach((s, i) => {
      const lv = p.skills[s.id]; if (!lv) return;
      const b = { x: 8 + this.skillBtns.length * 54, y: H - 30, w: 50, h: 22, id: s.id }; this.skillBtns.push(b);
      const cd = this.cd[s.id], ready = cd <= 0;
      rect(ctx, C.ink, b.x - 1, b.y - 1, b.w + 2, b.h + 2); rect(ctx, ready ? s.color : '#2a2f4a', b.x, b.y, b.w, b.h);
      if (!ready) rect(ctx, 'rgba(0,0,0,0.5)', b.x, b.y, b.w * (cd / s.cd(lv)), b.h);
      text(ctx, `${s.key} ${s.label}`, b.x + b.w / 2, b.y + 14, { size: 5, color: ready ? C.ink : '#8f98c4', align: 'center', shadow: ready ? false : true });
    });
    if (this.banner > 0 && this.state === 'play') text(ctx, this.dungeon ? `ROOM ${this.room + 1}: ${this.roomType().toUpperCase()}` : this.tower ? (this.cfg && this.cfg.boss ? 'BOSS FLOOR ' : this.cfg && this.cfg.elite ? 'ELITE FLOOR ' : 'FLOOR ') + this.floor : 'WAVE ' + this.wave, W / 2, 90, { size: 16, color: this.cfg && this.cfg.boss ? '#ff7a5a' : C.gold, align: 'center' });

    if (this.state === 'intro') {
      rect(ctx, 'rgba(6,10,34,0.82)', 0, 0, W, H);
      text(ctx, this.dungeon ? 'DUNGEON - TIER ' + this.tier : this.tower ? 'THE TOWER - FLOOR ' + this.floor : 'MONSTER HUNT', W / 2, 80, { size: 14, color: C.gold, align: 'center' });
      text(ctx, 'STOP THE MONSTERS BEFORE THEY REACH THE CAMP', W / 2, 106, { size: 6, align: 'center' });
      text(ctx, G.input.isTouch ? 'TAP A MONSTER TO SHOOT' : 'CLICK TO SHOOT   R TO RELOAD', W / 2, 120, { size: 6, align: 'center' });
      const lo = this.special !== 'standard' ? `${AMMO[this.special].label} x${p.ammo[this.special]}: ${AMMO[this.special].desc}` : 'STANDARD AMMO (CRAFT MORE AT THE BENCH)';
      text(ctx, 'AMMO: ' + lo, W / 2, 140, { size: 6, color: '#9fb0e0', align: 'center' });
      if (this.dungeon) {
        const maxT = Math.min(3, p.dungeon.cleared + 1);
        this.tierBtns = [{ x: W / 2 - 90, y: 144, w: 24, h: 18, label: '<', d: -1 }, { x: W / 2 + 66, y: 144, w: 24, h: 18, label: '>', d: 1 }];
        this.tierBtns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m0.x, m0.y, b.x, b.y, b.w, b.h) }));
        text(ctx, `TIER ${this.tier}${this.tier > p.dungeon.cleared ? '' : ' (CLEARED)'}`, W / 2, 157, { size: 7, color: C.gold, align: 'center' });
        text(ctx, '6 ROOMS: FIGHT, SWARM, AMBUSH, TREASURE, BOSS', W / 2, 204, { size: 5, color: '#8fa0d0', align: 'center' });
        this.maxTier = maxT;
      }
      this.startBtn = { x: W / 2 - 70, y: this.dungeon ? 172 : 160, w: 140, h: 24 };
      button(ctx, 'START', this.startBtn.x, this.startBtn.y, 140, 24, { hot: inRect(m0.x, m0.y, this.startBtn.x, this.startBtn.y, 140, 24) });
    }
    if (this.state === 'pick') {
      rect(ctx, 'rgba(6,10,34,0.9)', 0, 0, W, H);
      text(ctx, this.roomType() === 'treasure' ? 'TREASURE ROOM - CHOOSE A BOON' : 'CHOOSE A BOON', W / 2, 62, { size: 11, color: C.gold, align: 'center' });
      text(ctx, 'LASTS FOR THIS DUNGEON RUN   +2 HP', W / 2, 78, { size: 6, color: '#9fb0e0', align: 'center' });
      this.cards = this.choices.map((b, i) => ({ x: 34 + i * 140, y: 98, w: 128, h: 96, b }));
      this.cards.forEach((c) => {
        const hot = inRect(m0.x, m0.y, c.x, c.y, c.w, c.h);
        rect(ctx, C.ink, c.x - 1, c.y - 1, c.w + 2, c.h + 2); rect(ctx, hot ? '#3a4a8a' : '#242b52', c.x, c.y, c.w, c.h);
        text(ctx, c.b.label, c.x + c.w / 2, c.y + 34, { size: 7, color: C.gold, align: 'center' });
        text(ctx, c.b.desc, c.x + c.w / 2, c.y + 58, { size: 6, align: 'center' });
      });
      if (this.buffNames.length) text(ctx, 'BOONS: ' + this.buffNames.join(', '), W / 2, 226, { size: 5, color: '#8fa0d0', align: 'center' });
    }
    if (this.state === 'floor') {
      rect(ctx, 'rgba(6,10,34,0.86)', 70, 50, 340, 170);
      text(ctx, `FLOOR ${this.floor} CLEARED`, W / 2, 86, { size: 14, color: C.gold, align: 'center' });
      const l = this.lastLoot;
      text(ctx, `+${l.coins} COINS  ${l.powder} POWDER  ${l.lead} LEAD  ${l.core} CORE`, W / 2, 112, { size: 6, color: C.gold, align: 'center' });
      text(ctx, this.floor >= 100 ? 'YOU CONQUERED THE TOWER!' : 'NEXT: FLOOR ' + (this.floor + 1) + (this.floor % 10 === 9 ? ' (BOSS)' : ''), W / 2, 134, { size: 7, align: 'center' });
      this.nextBtn = { x: 100, y: 160, w: 130, h: 24 }; this.leaveBtn = { x: 250, y: 160, w: 130, h: 24 };
      if (this.floor < 100) button(ctx, 'NEXT FLOOR', 100, 160, 130, 24, { hot: inRect(m0.x, m0.y, 100, 160, 130, 24) });
      button(ctx, 'LEAVE TOWER', 250, 160, 130, 24, { hot: inRect(m0.x, m0.y, 250, 160, 130, 24) });
    }
    if (this.state === 'done') {
      rect(ctx, 'rgba(6,10,34,0.86)', 70, 40, 340, 190);
      text(ctx, this.won ? (this.dungeon ? 'DUNGEON CLEARED!' : 'CAMP SAVED!') : (this.tower || this.dungeon ? 'DEFEATED' : 'OVERRUN'), W / 2, 76, { size: 16, color: this.won ? C.gold : '#ff7a5a', align: 'center' });
      text(ctx, this.dungeon ? `ROOM ${this.room + 1}/${this.rooms.length}   KILLS ${this.kills}${this.chestAmmo && this.won ? '   CHEST: 10 ' + AMMO[this.chestAmmo].label : ''}` : this.tower ? `REACHED FLOOR ${this.floor}   BEST ${p.tower.best}   KILLS ${this.kills}` : `WAVE ${Math.min(this.wave, WAVES)}/${WAVES}   KILLS ${this.kills}`, W / 2, 100, { size: 7, align: 'center' });
      const l = this.lastLoot || this.loot;
      text(ctx, `LOOT: ${l.coins} COINS  ${l.powder} POWDER  ${l.lead} LEAD  ${l.core} CORE`, W / 2, 122, { size: 6, color: C.gold, align: 'center' });
      if (this.newBest) text(ctx, 'NEW BEST!', W / 2, 140, { size: 8, color: '#7ad67a', align: 'center' });
      this.again = { x: 100, y: 164, w: 130, h: 24 }; this.back = { x: 250, y: 164, w: 130, h: 24 };
      button(ctx, this.tower || this.dungeon ? 'TRY AGAIN' : 'HUNT AGAIN', 100, 164, 130, 24, { hot: inRect(m0.x, m0.y, 100, 164, 130, 24) });
      button(ctx, 'BACK TO CAMP', 250, 164, 130, 24, { hot: inRect(m0.x, m0.y, 250, 164, 130, 24) });
    }
  }

  onDown(x, y) {
    sfx.unlock();
    if (this.state === 'intro') {
      if (this.dungeon) for (const b of this.tierBtns || []) if (inRect(x, y, b.x, b.y, b.w, b.h)) { this.tier = Math.max(1, Math.min(this.maxTier, this.tier + b.d)); this.floor = this.roomFloor(); return; }
      if (inRect(x, y, this.startBtn.x, this.startBtn.y, 140, 24)) { this.state = 'play'; return; }
      const b = this.btns.find((q) => q.label === 'MENU' && inRect(x, y, q.x, q.y, q.w, q.h)); if (b) b.act();
      return;
    }
    if (this.state === 'done') {
      if (inRect(x, y, this.again.x, this.again.y, 130, 24)) this.G.go('hunt', this.dungeon ? { dungeon: true, tier: this.tier } : this.tower ? { tower: true } : {});
      else if (inRect(x, y, this.back.x, this.back.y, 130, 24)) this.G.go('lobby');
      return;
    }
    if (this.state === 'pick') {
      const c = (this.cards || []).find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (c) this.choose(c.b);
      return;
    }
    if (this.state === 'floor') {
      if (this.floor < 100 && inRect(x, y, this.nextBtn.x, this.nextBtn.y, 130, 24)) this.nextFloor();
      else if (inRect(x, y, this.leaveBtn.x, this.leaveBtn.y, 130, 24)) this.G.go('lobby');
      return;
    }
    const sb = (this.skillBtns || []).find((q) => inRect(x, y, q.x, q.y, q.w, q.h));
    if (sb) { this.useSkill(sb.id); return; }
    const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h));
    if (b) { b.act(); return; }
    this.fire(x, y);
  }
  onKey(k) {
    if (k === 'r') this.reload();
    if (k === 'Escape') this.G.go('lobby');
    const s = SKILLS.find((q) => q.key === k); if (s) this.useSkill(s.id);
  }
}
