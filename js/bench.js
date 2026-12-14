import { C, rect, text, button, inRect, drawFire } from './art.js';
import { saveProfile } from './save.js';
import { AMMO } from './hunt.js';
import { sfx } from './audio.js';

const W = 480, H = 270, BATCH = 10;
const RECIPES = [
  { id: 'pierce', cost: { powder: 2, lead: 2, coins: 5 } },
  { id: 'explosive', cost: { powder: 3, core: 1, coins: 8 } },
  { id: 'frost', cost: { powder: 2, core: 2, coins: 6 } },
];

function costText(c) { return Object.entries(c).map(([k, v]) => v + ' ' + k.toUpperCase()).join('  '); }

export class Bench {
  constructor(G) { this.G = G; }
  enter() { this.msg = ''; this.msgT = 0; }
  update(dt) { this.msgT = Math.max(0, this.msgT - dt); }

  canCraft(r) {
    const p = this.G.profile;
    return Object.entries(r.cost).every(([k, v]) => (k === 'coins' ? p.coins : p.mats[k]) >= v);
  }

  craft(r) {
    const p = this.G.profile;
    if (!this.canCraft(r)) { this.say('NOT ENOUGH MATERIALS'); sfx.empty(); return; }
    Object.entries(r.cost).forEach(([k, v]) => { if (k === 'coins') p.coins -= v; else p.mats[k] -= v; });
    p.ammo[r.id] += BATCH;
    if (p.loadout === 'standard') p.loadout = r.id;
    saveProfile(p); sfx.hit();
    this.say(`CRAFTED ${BATCH} ${AMMO[r.id].label}`);
  }

  say(m) { this.msg = m; this.msgT = 2; }

  draw(ctx) {
    const G = this.G, p = G.profile, m = G.input.pointer, t = G.t;
    rect(ctx, '#1a1722', 0, 0, W, H);
    rect(ctx, '#2a2233', 0, 0, W, 30);
    drawFire(ctx, 44, 250, t, 1.2);
    text(ctx, 'CRAFTING BENCH', W / 2, 20, { size: 11, color: C.gold, align: 'center' });
    rect(ctx, 'rgba(8,12,34,0.7)', 8, 36, W - 16, 18);
    text(ctx, `COINS ${p.coins}   POWDER ${p.mats.powder}   LEAD ${p.mats.lead}   CORE ${p.mats.core}`, W / 2, 48, { size: 6, color: C.gold, align: 'center' });
    this.btns = [];
    RECIPES.forEach((r, i) => {
      const y = 64 + i * 48, a = AMMO[r.id], ok = this.canCraft(r);
      rect(ctx, '#241f30', 24, y, W - 48, 42);
      rect(ctx, a.color, 24, y, 4, 42);
      text(ctx, `${a.label} x${BATCH}`, 38, y + 14, { size: 8, color: a.color });
      text(ctx, a.desc, 38, y + 27, { size: 6, color: '#9fb0e0' });
      text(ctx, costText(r.cost), 38, y + 38, { size: 6, color: ok ? C.white : '#8a6a6a' });
      text(ctx, 'OWNED ' + p.ammo[r.id], 300, y + 14, { size: 6, align: 'center' });
      this.btns.push({ x: 332, y: y + 6, w: 58, h: 14, label: 'CRAFT', size: 6, color: ok ? '#2f7a45' : '#3a3a48', act: () => this.craft(r) });
      const eq = p.loadout === r.id;
      this.btns.push({ x: 396, y: y + 6, w: 58, h: 14, label: eq ? 'EQUIPPED' : 'EQUIP', size: 6, color: eq ? '#a8781d' : '#2a3a63', act: () => { p.loadout = r.id; saveProfile(p); sfx.click(); } });
    });
    const std = p.loadout === 'standard';
    this.btns.push({ x: 332, y: 214, w: 122, h: 14, label: std ? 'STANDARD EQUIPPED' : 'USE STANDARD', size: 6, color: std ? '#a8781d' : '#2a3a63', act: () => { p.loadout = 'standard'; saveProfile(p); sfx.click(); } });
    this.btns.push({ x: 24, y: 240, w: 100, h: 20, label: 'BACK TO CAMP', size: 7, act: () => G.go('lobby') });
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h), size: b.size, color: b.color }));
    text(ctx, 'SPECIAL AMMO WORKS IN MONSTER HUNT ONLY', 24, 232, { size: 6, color: '#8fa0d0' });
    if (this.msgT > 0) text(ctx, this.msg, W / 2, 238, { size: 8, color: C.gold, align: 'center' });
  }

  onDown(x, y) { sfx.unlock(); const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b) b.act(); }
  onKey(k) { if (k === 'Escape') this.G.go('lobby'); }
}
