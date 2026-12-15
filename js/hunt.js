import { C, rect, text, button, inRect, drawFire, drawTree, drawChibi } from './art.js';
import { saveProfile } from './save.js';
import { sfx } from './audio.js';
import { SKILLS } from './skills.js';
import { ITEMS, applyStats, charDef, rollItem, drawItemIcon, RARITY_COL } from './items.js';
import { ZONES, zoneOfFloor, MON, BOSSES, bossForFloor, KIND_LABEL, floorKind, RARITY, perkDef, rollPerk, MAX_EQUIP } from './content.js';

const W = 480, H = 270, MAG = 12, WAVES = 5, PX = 240, PY = 236;
export const MAX_TIER = 5;

export const BUFFS = [
  { id: 'vital', label: 'VITALITY', desc: '+1 MAX HP', apply: (h) => { h.B.hpMax++; h.hp++; } },
  { id: 'steady', label: 'STEADY AIM', desc: 'BIGGER HIT AREA', apply: (h) => { h.B.pad += 4; } },
  { id: 'quick', label: 'QUICK HANDS', desc: 'FASTER RELOAD', apply: (h) => { h.B.reload += 0.5; } },
  { id: 'drum', label: 'EXTENDED MAG', desc: '+6 AMMO PER MAG', apply: (h) => { h.B.mag += 6; h.ammo += 6; } },
  { id: 'lucky', label: 'LUCKY', desc: '+50% COINS', apply: (h) => { h.B.coin += 0.5; } },
  { id: 'cool', label: 'COOL HEAD', desc: 'SKILLS -25% COOLDOWN', apply: (h) => { h.B.cd += 0.25; } },
  { id: 'power', label: 'HOLLOW POINT', desc: '+1 SHOT DAMAGE', apply: (h) => { h.B.dmg++; } },
];

export const AMMO = {
  pierce: { label: 'PIERCE', color: '#6fd0ff', desc: 'HITS EVERYTHING IN A LINE' },
  explosive: { label: 'EXPLOSIVE', color: '#ff7a3a', desc: 'BLAST AROUND THE TAP' },
  frost: { label: 'FROST', color: '#bfe9ff', desc: 'SLOWS MONSTERS' },
};

const HP_SCALE = { brute: 15, armored: 12, splitter: 20, ghost: 20 };

function genRooms(t) {
  const n = 6 + 2 * (t - 1);
  const pool = ['swarm', 'ambush', 'target'];
  if (t >= 2) pool.push('armor', 'splitter');
  if (t >= 3) pool.push('ghost', 'rush');
  const rooms = [];
  for (let i = 0; i < n - 2; i++) rooms.push(i === 0 ? 'fight' : i % 3 === 2 ? 'treasure' : pool[Math.floor(Math.random() * pool.length)]);
  if (t >= 2) rooms[n - 4] = 'miniboss';
  rooms.push('treasure', 'boss');
  return rooms;
}

function lighten(hex) {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.min(255, v + 70);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

function drawMonster(ctx, m, t, hidden) {
  const ty = m.type, r = ty.r, x = m.x, y = m.y, bob = Math.sin(t * 10 + m.seed) > 0 ? 1 : 0;
  ctx.save();
  if (ty.ghost) ctx.globalAlpha = hidden ? 0.22 : 0.8;
  rect(ctx, 'rgba(0,0,0,0.3)', x - r, y + r - 2, r * 2, 4);
  if (ty.target) {
    rect(ctx, '#f4f1e8', x - r, y - r, r * 2, r * 2);
    rect(ctx, '#d8392b', x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4);
    rect(ctx, '#f4f1e8', x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8);
    rect(ctx, '#ffd04a', x - r * 0.18, y - r * 0.18, r * 0.36, r * 0.36);
    rect(ctx, C.ink, x - r, y + r + 2, r * 2, 2); rect(ctx, '#7ad67a', x - r, y + r + 2, r * 2 * Math.max(0, m.life / m.lifeMax), 2);
    ctx.restore(); return;
  }
  if (ty.id === 'swift') rect(ctx, 'rgba(255,208,74,0.35)', x - 3, y - r - 10 + bob, 6, 10);
  const col = m.frost > 0 ? '#8fd0ff' : ty.color;
  rect(ctx, col, x - r, y - r + bob, r * 2, r * 2 - bob);
  rect(ctx, 'rgba(255,255,255,0.2)', x - r, y - r + bob, r * 2, 3);
  if (ty.split) rect(ctx, 'rgba(0,0,0,0.35)', x - 1, y - r + bob, 2, r * 2 - bob);
  if (ty.armor) { rect(ctx, '#d9deea', x - r, y - r + bob, r * 2, 3); rect(ctx, '#d9deea', x - r, y - r + bob, 2, r * 2 - bob); rect(ctx, '#d9deea', x + r - 2, y - r + bob, 2, r * 2 - bob); }
  if (ty.big) { const h = lighten(ty.color); rect(ctx, h, x - r, y - r - 6 + bob, 5, 7); rect(ctx, h, x + r - 5, y - r - 6 + bob, 5, 7); }
  rect(ctx, '#ffe9a8', x - r * 0.55, y - r * 0.3 + bob, r * 0.35, r * 0.4);
  rect(ctx, '#ffe9a8', x + r * 0.2, y - r * 0.3 + bob, r * 0.35, r * 0.4);
  rect(ctx, C.ink, x - r * 0.45, y - r * 0.15 + bob, r * 0.18, r * 0.25);
  rect(ctx, C.ink, x + r * 0.3, y - r * 0.15 + bob, r * 0.18, r * 0.25);
  if (m.max > 1) { rect(ctx, C.ink, x - r, y - r - 5, r * 2, 3); rect(ctx, '#e0453a', x - r, y - r - 5, r * 2 * Math.max(0, m.hp) / m.max, 3); }
  ctx.restore();
}

function drawDeco(ctx, kind, x, y, t) {
  if (kind === 'tree') return drawTree(ctx, x, y, 1.1);
  rect(ctx, 'rgba(0,0,0,0.25)', x - 8, y - 1, 16, 4);
  if (kind === 'reed') { [-5, 0, 5].forEach((d, i) => { rect(ctx, '#4f6b2a', x + d, y - 16 - i * 3, 2, 16 + i * 3); rect(ctx, '#7a5a2a', x + d - 1, y - 20 - i * 3, 4, 4); }); }
  if (kind === 'cactus') { rect(ctx, '#2f6a3a', x - 3, y - 26, 6, 26); rect(ctx, '#2f6a3a', x - 10, y - 18, 4, 10); rect(ctx, '#2f6a3a', x - 10, y - 10, 10, 3); rect(ctx, '#2f6a3a', x + 6, y - 22, 4, 10); rect(ctx, '#2f6a3a', x, y - 13, 9, 3); }
  if (kind === 'ice') { ctx.fillStyle = '#a8d8ff'; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x - 2, y - 28); ctx.lineTo(x + 3, y); ctx.fill(); ctx.fillStyle = '#d6efff'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 7, y - 18); ctx.lineTo(x + 12, y); ctx.fill(); }
  if (kind === 'lava') { rect(ctx, '#1b0f0e', x - 10, y - 8, 20, 9); const f = 0.5 + Math.sin(t * 3 + x) * 0.3; rect(ctx, `rgba(255,120,20,${f})`, x - 8, y - 5, 5, 2); rect(ctx, `rgba(255,190,60,${f})`, x + 1, y - 3, 7, 2); }
}

export class Hunt {
  constructor(G) { this.G = G; }
  enter(opts = {}) {
    const p = this.G.profile;
    this.tower = !!opts.tower;
    this.dungeon = !!opts.dungeon;
    this.tier = Math.min(MAX_TIER, opts.tier || 1);
    this.B = { hpMax: 0, pad: 0, reload: 0, mag: 0, coin: 0, cd: 0, dmg: 0, mat: 0, crit: 0 };
    for (const u of p.equip) {
      const it = p.perks.find((q) => q.u === u);
      if (it) perkDef(it.id).apply(this.B, RARITY[it.r].mult);
    }
    applyStats(this.B, charDef(p.char).stats);
    for (const u of Object.values(p.gear || {})) { const it = (p.inv || []).find((q) => q.u === u); if (it) applyStats(this.B, ITEMS[it.id].stats); }
    this.B.mag = Math.max(-MAG + 3, this.B.mag); this.B.dmg = Math.max(-0.5, this.B.dmg); this.B.reload = Math.min(0.9, this.B.reload);
    this.itemDrops = [];
    this.room = 0; this.buffNames = []; this.choices = []; this.perkDrops = []; this.cfg = null; this.note = '';
    if (this.dungeon) this.setupDungeon();
    else this.floor = opts.floor || (this.tower ? p.tower.best + 1 : 0);
    this.cd = { focus: 0, blast: 0, shield: 0, pulse: 0 }; this.focusT = 0; this.shieldT = 0; this.blastReady = false;
    this.state = 'intro';
    this.hp = this.hpMax; this.wave = 0; this.mons = []; this.parts = []; this.rings = []; this.kills = 0; this.score = 0;
    this.ammo = this.mag; this.reloading = 0; this.spawnLeft = 0; this.spawnT = 0; this.banner = 0; this.shake = 0; this.flash = 0;
    this.bossPending = null;
    this.special = p.loadout !== 'standard' && p.ammo[p.loadout] > 0 ? p.loadout : 'standard';
    this.loot = { coins: 0, powder: 0, lead: 0, core: 0 };
    this.cx = W / 2; this.cy = 120;
    this.G.ctx.canvas.style.cursor = 'none';
  }
  exit() { this.G.ctx.canvas.style.cursor = ''; }

  get mag() { return MAG + this.B.mag; }
  get hpMax() { return 5 + this.B.hpMax; }
  get zone() { return this.dungeon ? ZONES[this.tier - 1] : this.tower ? zoneOfFloor(this.floor) : ZONES[0]; }
  roomFloor() { return 4 + this.tier * 8 + this.room * 2; }
  roomType() { return this.rooms[this.room]; }
  curKind() { return this.dungeon ? (this.roomType() === 'fight' ? 'standard' : this.roomType()) : this.tower ? floorKind(this.floor) : 'standard'; }

  setupDungeon() { this.rooms = genRooms(this.tier); this.room = 0; this.floor = this.roomFloor(); }

  grantPerk(bonus) {
    const it = rollPerk(bonus);
    this.G.profile.perks.push(it); this.perkDrops.push(it); this.lastPerk = it; sfx.perk();
    // gear drop alongside every perk drop
    const id = rollItem(bonus), p = this.G.profile;
    p.inv.push({ u: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), id }); this.itemDrops.push(id); this.lastItem = id;
  }

  roomClear() {
    const kind = this.roomType();
    this.commitLoot();
    if (kind === 'miniboss' && Math.random() < 0.4) this.grantPerk(1.2);
    if (kind === 'boss') return this.finish(true);
    this.nextRoom(1);
  }

  nextRoom(heal) {
    this.room++; this.floor = this.roomFloor(); this.wave = 0; this.mons = []; this.rings = []; this.state = 'play';
    this.hp = Math.min(this.hpMax, this.hp + heal); this.ammo = this.mag; this.reloading = 0; this.banner = 0; this.note = '';
  }

  openPick() {
    const pool = BUFFS.filter((b) => b.id !== 'vital' || this.B.hpMax < 4).sort(() => Math.random() - 0.5);
    this.choices = pool.slice(0, 3);
    this.hp = Math.min(this.hpMax, this.hp + 2);
    this.state = 'pick';
  }

  choose(b) {
    b.apply(this); this.buffNames.push(b.label); sfx.hit();
    this.nextRoom(0);
  }

  buildCfg(kind, f) {
    const c = { kind, count: Math.min(60, 6 + Math.floor(f * 0.9)), brute: Math.min(0.6, 0.08 + f * 0.012), mult: Math.min(2.2, 1 + f * 0.012), gap: Math.max(0.3, 1.0 - f * 0.01), boss: false, mini: false };
    if (kind === 'swarm') { c.count = Math.round(c.count * 1.6); c.brute = 0; c.mult += 0.25; c.gap = 0.32; }
    if (kind === 'ambush') { c.count = Math.round(c.count * 0.6); c.brute = 0.65; }
    if (kind === 'rush') { c.count = Math.round(c.count * 1.1); c.gap = Math.max(0.3, c.gap * 0.7); }
    if (kind === 'splitter' || kind === 'ghost' || kind === 'armor') c.count = Math.round(c.count * 0.8);
    if (kind === 'elite') { c.count += 6; c.brute = Math.min(0.8, c.brute + 0.2); }
    if (kind === 'target') { c.count = Math.min(24, 10 + Math.floor(f / 10)); c.gap = 0.8; c.life = Math.max(1.4, 2.8 - f * 0.012); }
    if (kind === 'boss') { c.boss = true; c.count = Math.round(c.count * 0.6); }
    if (kind === 'miniboss') { c.mini = true; c.count = Math.round(c.count * 0.5); }
    return c;
  }

  nextWave() {
    this.wave++;
    if (this.dungeon && this.roomType() === 'treasure') { this.cfg = null; this.openPick(); return; }
    if (this.dungeon || this.tower) {
      const c = this.cfg = this.buildCfg(this.curKind(), this.floor);
      this.spawnLeft = c.count; this.spawnT = 1.2; this.banner = 2.4;
      this.tHit = 0; this.tTotal = c.count; this.note = '';
      this.bossPending = c.boss || c.mini ? (c.boss ? 'boss' : 'mini') : null;
      if (this.bossPending) sfx.boss();
      return;
    }
    this.cfg = null;
    this.spawnLeft = 5 + this.wave * 3; this.spawnT = 1.2; this.banner = 2.2;
  }

  bossDef() { return this.dungeon ? BOSSES[(this.tier - 1) % 5] : bossForFloor(this.floor); }

  spawnBoss(kind) {
    const f = this.floor, d = kind === 'boss' ? this.bossDef() : BOSSES[(this.room + this.tier) % 5];
    const hp = kind === 'boss' ? 30 + f * 2 : 14 + f;
    const type = { ...MON.boss, hp, color: d.color, name: d.name, ability: kind === 'boss' ? d.ability : null, ghost: kind === 'boss' && d.ghost, hive: kind === 'boss' && d.hive };
    if (kind === 'mini') { type.r = 19; type.coins = 10; type.name = 'MINI ' + d.name; }
    this.mons.push(this.mk(type, W / 2, -20, hp));
  }

  mk(type, x, y, hp) {
    return { type, hp, max: hp, x, y, frost: 0, stun: 0, seed: Math.random() * 9, hitT: 0, mult: this.cfg ? this.cfg.mult : 1, ab: 3, dash: 0, life: 0, lifeMax: 0 };
  }

  pickType(c) {
    const r = Math.random(), f = this.floor;
    switch (c.kind) {
      case 'rush': return r < 0.7 ? MON.swift : MON.runner;
      case 'splitter': return r < 0.5 ? MON.splitter : MON.runner;
      case 'ghost': return r < 0.45 ? MON.ghost : r < 0.6 ? MON.brute : MON.runner;
      case 'armor': return r < 0.4 ? MON.armored : r < 0.6 ? MON.brute : MON.runner;
      case 'elite': {
        const pool = [MON.brute, MON.brute, MON.runner];
        if (f >= 12) pool.push(MON.splitter); if (f >= 14) pool.push(MON.armored); if (f >= 18) pool.push(MON.ghost);
        return pool[Math.floor(Math.random() * pool.length)];
      }
      default: return r < c.brute ? MON.brute : MON.runner;
    }
  }

  spawnOne() {
    const c = this.cfg;
    if (c && c.kind === 'target') {
      const m = this.mk(MON.target, 40 + Math.random() * (W - 80), 36 + Math.random() * 130, 1);
      m.life = m.lifeMax = c.life; this.mons.push(m); return;
    }
    const type = c ? this.pickType(c) : Math.random() < 0.12 + this.wave * 0.04 ? MON.brute : MON.runner;
    const hp = type.hp + (c && HP_SCALE[type.id] ? Math.floor(this.floor / HP_SCALE[type.id]) : 0);
    this.mons.push(this.mk(type, 30 + Math.random() * (W - 60), -12, hp));
  }

  useSkill(id) {
    const p = this.G.profile, s = SKILLS.find((q) => q.id === id), lv = p.skills[id];
    if (this.state !== 'play' || !lv || this.cd[id] > 0) return;
    this.cd[id] = s.cd(lv) * (1 - Math.min(0.6, this.B.cd));
    if (id === 'focus') this.focusT = s.dur(lv);
    if (id === 'blast') this.blastReady = true;
    if (id === 'shield') this.shieldT = s.dur(lv);
    if (id === 'pulse') {
      for (const m of this.mons) { if (m.type.target) continue; m.stun = s.dur(lv); m.y = Math.max(-12, m.y - 40); }
      this.rings.push({ x: PX, y: PY - 10, age: 0, r: 220, c: s.color });
    }
    sfx.hit();
  }

  hidden(m) { return !!m.type.ghost && Math.sin(this.G.t * 2.2 + m.seed) < -0.25; }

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
    if (this.bossPending && this.banner <= 0.6) { this.spawnBoss(this.bossPending); this.bossPending = null; }
    if (this.spawnLeft > 0) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        const c = this.cfg;
        this.spawnLeft--; this.spawnT = c ? c.gap : Math.max(0.35, 1.0 - this.wave * 0.12);
        this.spawnOne();
      }
    }
    const add = [];
    for (const m of this.mons) {
      m.frost = Math.max(0, m.frost - dt); m.hitT = Math.max(0, m.hitT - dt);
      if (m.type.target) { m.life -= dt; if (m.life <= 0) m.dead = true; continue; }
      if (m.stun > 0) { m.stun -= dt; continue; }
      let k = (m.frost > 0 ? 0.35 : 1) * (this.focusT > 0 ? 0.4 : 1) * (m.mult || 1);
      if (m.type.ability === 'summon') { m.ab -= dt; if (m.ab <= 0) { m.ab = 3.5; sfx.split(); for (const d of [-14, 14]) add.push(this.mk(MON.runner, m.x + d, m.y, 1)); } }
      if (m.type.ability === 'dash') { m.ab -= dt; if (m.ab <= 0) { m.dash = 1; m.ab = 4.5; } if (m.dash > 0) { m.dash -= dt; k *= 3.2; } }
      const dx = PX - m.x, dy = PY - 12 - m.y, l = Math.hypot(dx, dy) || 1;
      m.x += dx / l * m.type.speed * k * dt; m.y += dy / l * m.type.speed * k * dt;
      if (l < 18) { m.dead = true; m.reached = true; }
    }
    for (const a of add) { a.mult = this.cfg ? this.cfg.mult : 1; this.mons.push(a); }
    for (const m of this.mons) {
      if (m.reached) { if (this.shieldT > 0) { sfx.click(); continue; } this.hp -= m.type.dmg || 1; this.shake = 6; sfx.empty(); }
      else if (m.dead && m.type.target && m.life <= 0) { /* expired target */ }
    }
    this.mons = this.mons.filter((m) => !m.dead);
    if (this.hp <= 0) return this.finish(false);
    if (this.spawnLeft === 0 && this.mons.length === 0 && this.banner <= 0 && !this.bossPending) this.roomDone();
  }

  roomDone() {
    const c = this.cfg;
    if (c && c.kind === 'target') {
      const need = Math.ceil(this.tTotal * 0.6);
      if (this.tHit < need) {
        this.hp -= 2; this.shake = 6; sfx.empty(); this.note = `HIT ${this.tHit}/${this.tTotal}  NEED ${need}: -2 HP`;
        if (this.hp <= 0) return this.finish(false);
      } else this.note = `HIT ${this.tHit}/${this.tTotal}`;
    }
    if (this.dungeon) this.roomClear();
    else if (this.tower) this.floorClear();
    else if (this.wave >= WAVES) this.finish(true); else this.nextWave();
  }

  damage(m, n, kind = 'standard') {
    if (this.hidden(m)) return false;
    if (m.type.armor && kind === 'standard') n *= 0.5;
    m.hp -= n; m.hitT = 0.12;
    if (m.hp > 0) return true;
    m.dead = true; this.kills++; this.score += m.type.coins * 5;
    if (m.type.target) this.tHit++;
    this.loot.coins += Math.round(m.type.coins * (1 + this.B.coin));
    if (m.type.big) { this.loot.core += 3; this.loot.powder += 3; this.loot.lead += 3; }
    const r = Math.random();
    if (m.type.id === 'brute' || m.type.id === 'armored') { if (r < 0.6) this.loot.core++; } else if (r < 0.35) this.loot.powder++; else if (r < 0.6) this.loot.lead++; else if (r < 0.68) this.loot.core++;
    if (this.B.mat && Math.random() < this.B.mat) { const k = ['powder', 'lead', 'core'][Math.floor(Math.random() * 3)]; this.loot[k]++; }
    if (m.type.split) { sfx.split(); for (let i = 0; i < m.type.split; i++) this.mons.push(this.mk(MON.runner, m.x + (i ? 12 : -12), m.y, 1)); }
    if (m.type.hive) { sfx.split(); for (let i = 0; i < 8; i++) this.mons.push(this.mk(MON.runner, m.x + (i - 3.5) * 14, m.y, 1)); }
    for (let i = 0; i < 8; i++) this.parts.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 110, vy: -Math.random() * 90, life: 0.5, c: m.type.color });
    return true;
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
      for (const m of this.mons.slice()) if (near(m, x, y, 34) && this.damage(m, 3, kind)) hit = true;
    } else if (kind === 'pierce') {
      const dx = x - PX, dy = y - PY, l = Math.hypot(dx, dy) || 1;
      this.rings.push({ x, y, age: 0, r: 10, c: '#6fd0ff', line: true });
      for (const m of this.mons.slice()) {
        const t = ((m.x - PX) * dx + (m.y - PY) * dy) / (l * l);
        const px = PX + dx * t, py = PY + dy * t;
        if (t > 0 && Math.hypot(m.x - px, m.y - py) < m.type.r + 4 && this.damage(m, 2, kind)) hit = true;
      }
    } else {
      const m = this.mons.filter((q) => near(q, x, y, 5 + this.B.pad) && !this.hidden(q)).sort((a, b) => b.y - a.y)[0];
      if (m && this.damage(m, (1 + this.B.dmg) * (Math.random() < this.B.crit ? 2 : 1), 'standard')) hit = true;
      if (kind === 'frost') {
        this.rings.push({ x, y, age: 0, r: 30, c: '#bfe9ff' });
        for (const q of this.mons.slice()) if (near(q, x, y, 30)) { q.frost = 3; if (this.damage(q, 1, kind)) hit = true; }
      }
    }
    if (hit) sfx.hit();
    if (this.ammo <= 0) this.reload();
  }
  reload() { if (this.reloading > 0 || this.ammo >= this.mag) return; this.reloading = Math.max(0.5, 1.4 - Math.min(0.9, this.B.reload)); sfx.reload(); }

  commitLoot() {
    const p = this.G.profile, l = this.loot;
    p.coins += l.coins; p.mats.powder += l.powder; p.mats.lead += l.lead; p.mats.core += l.core;
    this.lastLoot = { ...l };
    this.loot = { coins: 0, powder: 0, lead: 0, core: 0 };
  }

  floorClear() {
    const p = this.G.profile, kind = floorKind(this.floor);
    this.lastPerk = null; this.lastItem = null;
    this.loot.coins += 4 + Math.floor(this.floor / 2);
    this.commitLoot();
    if (kind === 'boss' && Math.random() < 0.7) this.grantPerk(1 + this.floor / 50);
    else if (kind === 'elite' && Math.random() < 0.25) this.grantPerk(1);
    p.tower.best = Math.max(p.tower.best, this.floor);
    if (p.loadout !== 'standard' && p.ammo[p.loadout] <= 0) p.loadout = 'standard';
    saveProfile(p);
    this.state = 'floor'; sfx.win();
  }

  nextFloor() {
    this.floor++; this.state = 'play'; this.wave = 0; this.mons = []; this.rings = []; this.hp = Math.min(this.hpMax, this.hp + 1); this.ammo = this.mag; this.reloading = 0; this.note = '';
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
      this.grantPerk(1.2 + 0.4 * t);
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

  perkLine(it) { return `${RARITY[it.r].label} ${perkDef(it.id).label}`; }

  title() {
    const k = this.curKind();
    if (this.cfg && this.cfg.boss) return this.bossDef().name;
    if (this.dungeon) return k === 'standard' ? 'FIGHT' : (KIND_LABEL[k] || k.toUpperCase());
    return k === 'standard' ? `FLOOR ${this.floor}` : KIND_LABEL[k];
  }

  draw(ctx) {
    const G = this.G, t = G.t, m0 = G.input.pointer, p = G.profile, z = this.zone;
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    rect(ctx, z.g[0], 0, 0, W, H);
    for (let i = 0; i < 70; i++) rect(ctx, i % 3 ? z.g[1] : z.g[2], (i * 83) % W, (i * 47) % H, 3, 2);
    [[20, 40], [450, 50], [60, 120], [430, 130]].forEach(([x, y]) => drawDeco(ctx, z.deco, x, y, t));
    rect(ctx, '#2d2a22', 0, 244, W, 26);
    drawFire(ctx, 170, 250, t, 1); drawFire(ctx, 310, 250, t, 1);
    this.mons.slice().sort((a, b) => a.y - b.y).forEach((m) => drawMonster(ctx, m, t, this.hidden(m)));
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
    ctx.fillStyle = z.tint; ctx.fillRect(0, 0, W, H);
    ctx.restore();

    if (this.state === 'play' || this.state === 'intro') {
      const x = Math.round(this.cx), y = Math.round(this.cy), col = this.reloading > 0 ? '#ffd04a' : '#ff4a3a';
      rect(ctx, col, x - 10, y - 1, 7, 2); rect(ctx, col, x + 4, y - 1, 7, 2); rect(ctx, col, x - 1, y - 10, 2, 7); rect(ctx, col, x - 1, y + 4, 2, 7); rect(ctx, '#fff', x - 1, y - 1, 2, 2);
    }
    // HUD
    rect(ctx, 'rgba(8,12,34,0.72)', 6, 6, 250, 18);
    for (let i = 0; i < this.hpMax; i++) rect(ctx, i < this.hp ? '#e0453a' : '#3a2230', 12 + i * (this.hpMax > 6 ? 9 : 12), 10, 7, 9);
    text(ctx, this.dungeon ? `T${this.tier} ROOM ${this.room + 1}/${this.rooms.length}  KILLS ${this.kills}` : this.tower ? `FLOOR ${this.floor}/100  KILLS ${this.kills}` : `WAVE ${Math.max(1, this.wave)}/${WAVES}  KILLS ${this.kills}`, 88, 18, { size: 6, color: C.gold });
    const sp = this.special !== 'standard' && p.ammo[this.special] > 0;
    text(ctx, this.reloading > 0 ? 'RELOADING' : `AMMO ${this.ammo}/${this.mag}`, W - 10, 18, { size: 7, color: this.ammo <= 3 ? '#ff7a5a' : C.white, align: 'right' });
    text(ctx, sp ? `${AMMO[this.special].label} x${p.ammo[this.special]}` : 'STANDARD', W - 10, 32, { size: 6, color: sp ? AMMO[this.special].color : '#9fb0e0', align: 'right' });
    if (this.cfg && this.cfg.kind === 'target' && this.state === 'play') text(ctx, `TARGETS ${this.tHit}/${this.tTotal}  NEED ${Math.ceil(this.tTotal * 0.6)}`, W / 2, 40, { size: 6, color: '#ffd04a', align: 'center' });
    this.btns = [{ x: 6, y: 28, w: 44, h: 14, label: 'MENU', size: 6, act: () => G.go('lobby') }, { x: W - 70, y: H - 30, w: 64, h: 22, label: 'RELOAD', size: 7, act: () => this.reload() }];
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m0.x, m0.y, b.x, b.y, b.w, b.h), size: b.size }));
    this.skillBtns = [];
    SKILLS.forEach((s) => {
      const lv = p.skills[s.id]; if (!lv) return;
      const b = { x: 8 + this.skillBtns.length * 54, y: H - 30, w: 50, h: 22, id: s.id }; this.skillBtns.push(b);
      const cd = this.cd[s.id], ready = cd <= 0;
      rect(ctx, C.ink, b.x - 1, b.y - 1, b.w + 2, b.h + 2); rect(ctx, ready ? s.color : '#2a2f4a', b.x, b.y, b.w, b.h);
      if (!ready) rect(ctx, 'rgba(0,0,0,0.5)', b.x, b.y, b.w * (cd / s.cd(lv)), b.h);
      text(ctx, `${s.key} ${s.label}`, b.x + b.w / 2, b.y + 14, { size: 5, color: ready ? C.ink : '#8f98c4', align: 'center', shadow: ready ? false : true });
    });
    if (this.banner > 0 && this.state === 'play' && (this.dungeon || this.tower || this.wave)) {
      const boss = this.cfg && (this.cfg.boss || this.cfg.mini);
      text(ctx, this.dungeon || this.tower ? this.title() : 'WAVE ' + this.wave, W / 2, 90, { size: 16, color: boss ? '#ff7a5a' : C.gold, align: 'center' });
      if (this.dungeon) text(ctx, `ROOM ${this.room + 1}/${this.rooms.length}  ${z.name}`, W / 2, 108, { size: 7, color: '#9fb0e0', align: 'center' });
      else if (this.tower) text(ctx, `FLOOR ${this.floor}  ${z.name}`, W / 2, 108, { size: 7, color: '#9fb0e0', align: 'center' });
    }

    if (this.state === 'intro') {
      rect(ctx, 'rgba(6,10,34,0.82)', 0, 0, W, H);
      text(ctx, this.dungeon ? 'DUNGEON - TIER ' + this.tier : this.tower ? 'THE TOWER - FLOOR ' + this.floor : 'MONSTER HUNT', W / 2, 74, { size: 14, color: C.gold, align: 'center' });
      if (this.dungeon || this.tower) text(ctx, z.name, W / 2, 92, { size: 7, color: '#9fb0e0', align: 'center' });
      text(ctx, 'STOP THE MONSTERS BEFORE THEY REACH THE CAMP', W / 2, 110, { size: 6, align: 'center' });
      text(ctx, G.input.isTouch ? 'TAP A MONSTER TO SHOOT' : 'CLICK TO SHOOT   R TO RELOAD', W / 2, 123, { size: 6, align: 'center' });
      const lo = this.special !== 'standard' ? `${AMMO[this.special].label} x${p.ammo[this.special]}: ${AMMO[this.special].desc}` : 'STANDARD AMMO (CRAFT MORE AT THE BENCH)';
      text(ctx, 'AMMO: ' + lo, W / 2, 140, { size: 6, color: '#9fb0e0', align: 'center' });
      if (this.dungeon) {
        const maxT = Math.min(MAX_TIER, p.dungeon.cleared + 1);
        this.tierBtns = [{ x: W / 2 - 90, y: 148, w: 24, h: 18, label: '<', d: -1 }, { x: W / 2 + 66, y: 148, w: 24, h: 18, label: '>', d: 1 }];
        this.tierBtns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m0.x, m0.y, b.x, b.y, b.w, b.h) }));
        text(ctx, `TIER ${this.tier}${this.tier > p.dungeon.cleared ? '' : ' (CLEARED)'}`, W / 2, 161, { size: 7, color: C.gold, align: 'center' });
        text(ctx, `${this.rooms.length} ROOMS - MINI BOSS - BOSS - PERK DROP`, W / 2, 210, { size: 5, color: '#8fa0d0', align: 'center' });
        this.maxTier = maxT;
      }
      this.startBtn = { x: W / 2 - 70, y: this.dungeon ? 176 : 160, w: 140, h: 24 };
      button(ctx, 'START', this.startBtn.x, this.startBtn.y, 140, 24, { hot: inRect(m0.x, m0.y, this.startBtn.x, this.startBtn.y, 140, 24) });
    }
    if (this.state === 'pick') {
      rect(ctx, 'rgba(6,10,34,0.9)', 0, 0, W, H);
      text(ctx, 'TREASURE ROOM - CHOOSE A BOON', W / 2, 62, { size: 11, color: C.gold, align: 'center' });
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
      rect(ctx, 'rgba(6,10,34,0.86)', 70, 44, 340, 182);
      text(ctx, `FLOOR ${this.floor} CLEARED`, W / 2, 80, { size: 14, color: C.gold, align: 'center' });
      const l = this.lastLoot;
      text(ctx, `+${l.coins} COINS  ${l.powder} POWDER  ${l.lead} LEAD  ${l.core} CORE`, W / 2, 102, { size: 6, color: C.gold, align: 'center' });
      if (this.note) text(ctx, this.note, W / 2, 116, { size: 6, color: this.note.includes('HP') ? '#ff7a5a' : '#7ad67a', align: 'center' });
      if (this.lastPerk) text(ctx, 'PERK: ' + this.perkLine(this.lastPerk), W / 2, 130, { size: 6, color: RARITY[this.lastPerk.r].color, align: 'center' });
      if (this.lastItem != null) { const it = ITEMS[this.lastItem]; drawItemIcon(ctx, it.id, 300, 126, 14); text(ctx, 'ITEM: ' + it.name, 296, 137, { size: 6, color: RARITY_COL[it.r], align: 'right' }); }
      const nk = floorKind(this.floor + 1), nb = nk === 'boss' ? bossForFloor(this.floor + 1).name : KIND_LABEL[nk];
      text(ctx, this.floor >= 100 ? 'YOU CONQUERED THE TOWER!' : `NEXT: FLOOR ${this.floor + 1}${nk === 'standard' ? '' : ' - ' + nb}`, W / 2, 148, { size: 7, align: 'center' });
      this.nextBtn = { x: 100, y: 168, w: 130, h: 24 }; this.leaveBtn = { x: 250, y: 168, w: 130, h: 24 };
      if (this.floor < 100) button(ctx, 'NEXT FLOOR', 100, 168, 130, 24, { hot: inRect(m0.x, m0.y, 100, 168, 130, 24) });
      button(ctx, 'LEAVE TOWER', 250, 168, 130, 24, { hot: inRect(m0.x, m0.y, 250, 168, 130, 24) });
    }
    if (this.state === 'done') {
      rect(ctx, 'rgba(6,10,34,0.86)', 70, 36, 340, 200);
      text(ctx, this.won ? (this.dungeon ? 'DUNGEON CLEARED!' : 'CAMP SAVED!') : (this.tower || this.dungeon ? 'DEFEATED' : 'OVERRUN'), W / 2, 72, { size: 16, color: this.won ? C.gold : '#ff7a5a', align: 'center' });
      text(ctx, this.dungeon ? `ROOM ${this.room + 1}/${this.rooms.length}   KILLS ${this.kills}${this.chestAmmo && this.won ? '   CHEST: 10 ' + AMMO[this.chestAmmo].label : ''}` : this.tower ? `REACHED FLOOR ${this.floor}   BEST ${p.tower.best}   KILLS ${this.kills}` : `WAVE ${Math.min(this.wave, WAVES)}/${WAVES}   KILLS ${this.kills}`, W / 2, 96, { size: 7, align: 'center' });
      const l = this.lastLoot || this.loot;
      text(ctx, `LOOT: ${l.coins} COINS  ${l.powder} POWDER  ${l.lead} LEAD  ${l.core} CORE`, W / 2, 116, { size: 6, color: C.gold, align: 'center' });
      this.perkDrops.slice(0, 3).forEach((it, i) => text(ctx, 'PERK: ' + this.perkLine(it), W / 2, 132 + i * 11, { size: 6, color: RARITY[it.r].color, align: 'center' }));
      this.itemDrops.slice(0, 3).forEach((id, i) => { const it = ITEMS[id]; drawItemIcon(ctx, id, 384, 124 + i * 15, 14); text(ctx, it.name, 380, 135 + i * 15, { size: 5, color: RARITY_COL[it.r], align: 'right' }); });
      if (this.newBest) text(ctx, 'NEW BEST!', W / 2, 140, { size: 8, color: '#7ad67a', align: 'center' });
      this.again = { x: 100, y: 176, w: 130, h: 24 }; this.back = { x: 250, y: 176, w: 130, h: 24 };
      button(ctx, this.tower || this.dungeon ? 'TRY AGAIN' : 'HUNT AGAIN', 100, 176, 130, 24, { hot: inRect(m0.x, m0.y, 100, 176, 130, 24) });
      button(ctx, 'BACK TO CAMP', 250, 176, 130, 24, { hot: inRect(m0.x, m0.y, 250, 176, 130, 24) });
    }
  }

  onDown(x, y) {
    sfx.unlock();
    if (this.state === 'intro') {
      if (this.dungeon) for (const b of this.tierBtns || []) if (inRect(x, y, b.x, b.y, b.w, b.h)) { this.tier = Math.max(1, Math.min(this.maxTier, this.tier + b.d)); this.setupDungeon(); return; }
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
