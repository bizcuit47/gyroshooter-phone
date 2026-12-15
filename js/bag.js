// Inventory: character + 5 equipment slots on the left, item grid on the right, details panel.
import { text, button, inRect } from './art.js';
import { saveProfile } from './save.js';
import { sfx } from './audio.js';
import { ITEMS, SLOTS, SLOT_LABEL, RARITY_COL, RARITY, statLines, applyStats, charDef, drawItemIcon, drawIcon, UI_ICON } from './items.js';
import { drawHero } from './sprite.js';

const W = 480, H = 270, COLS = 6, ROWS = 4, CELL = 34, GX = 196, GY = 52;
const TABS = ['all', ...SLOTS];
const SELL = [10, 30, 80, 200];

function frame(ctx, x, y, s, r, hot, sel) {
  ctx.fillStyle = sel ? '#3a3050' : hot ? '#2c2a3c' : '#1c1b26'; ctx.fillRect(x, y, s, s);
  ctx.strokeStyle = r == null ? '#3a3846' : RARITY_COL[r]; ctx.lineWidth = sel ? 1.6 : 1; ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
}

export class Bag {
  constructor(G) { this.G = G; }
  enter() { this.tab = 'all'; this.page = 0; this.sel = null; this.msg = ''; this.msgT = 0; }
  update(dt) { this.msgT = Math.max(0, this.msgT - dt); }
  say(s) { this.msg = s; this.msgT = 2; }
  list() {
    const p = this.G.profile;
    return p.inv.filter((q) => this.tab === 'all' || ITEMS[q.id].slot === this.tab)
      .sort((a, b) => ITEMS[b.id].r - ITEMS[a.id].r || ITEMS[a.id].slot.localeCompare(ITEMS[b.id].slot) || a.id - b.id);
  }
  equipped(u) { const g = this.G.profile.gear; return Object.keys(g).find((k) => g[k] === u); }
  equip(q) {
    const p = this.G.profile, slot = ITEMS[q.id].slot;
    if (p.gear[slot] === q.u) delete p.gear[slot]; else p.gear[slot] = q.u;
    saveProfile(p); sfx.click();
  }
  sell(q) {
    const p = this.G.profile, it = ITEMS[q.id], v = SELL[it.r];
    if (this.equipped(q.u)) { this.say('UNEQUIP IT FIRST'); sfx.empty(); return; }
    p.inv = p.inv.filter((x) => x.u !== q.u); p.coins += v; this.sel = null; saveProfile(p); sfx.hit(); this.say(`SOLD +${v} COINS`);
  }
  totals() {
    const p = this.G.profile, B = {};
    applyStats(B, charDef(p.char).stats);
    for (const u of Object.values(p.gear)) { const q = p.inv.find((x) => x.u === u); if (q) applyStats(B, ITEMS[q.id].stats); }
    return statLines(B);
  }
  draw(ctx) {
    const G = this.G, p = G.profile, m = G.input.pointer, t = G.t;
    ctx.fillStyle = '#12111a'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1c1a28'; ctx.fillRect(0, 0, W, 26);
    drawIcon(ctx, 'ui', UI_ICON.bag, 6, 3, 20);
    text(ctx, 'INVENTORY', 30, 18, { size: 9, color: '#ffd04a' });
    drawIcon(ctx, 'ui', UI_ICON.coin, W - 92, 5, 16); text(ctx, String(p.coins), W - 72, 18, { size: 7, color: '#ffd04a' });
    this.btns = [];

    // left: character + gear slots
    const c = charDef(p.char);
    ctx.fillStyle = '#1a1924'; ctx.fillRect(6, 32, 182, 232);
    drawHero(ctx, 96, 170, { char: p.char, h: 118, walk: 0 });
    text(ctx, c.name, 96, 186, { size: 7, color: '#ffd04a', align: 'center' });
    text(ctx, c.passive, 96, 197, { size: 5, color: '#9fe0a0', align: 'center' });
    const pos = { weapon: [12, 40], head: [150, 40], body: [150, 80], hands: [12, 80], feet: [150, 120] };
    SLOTS.forEach((s) => {
      const [x, y] = pos[s], u = p.gear[s], q = u && p.inv.find((z) => z.u === u), hot = inRect(m.x, m.y, x, y, 32, 32);
      frame(ctx, x, y, 32, q ? ITEMS[q.id].r : null, hot, q && this.sel && this.sel.u === q.u);
      if (q) drawItemIcon(ctx, q.id, x + 2, y + 2, 28); else text(ctx, SLOT_LABEL[s].slice(0, 4), x + 16, y + 19, { size: 4, color: '#5a5868', align: 'center' });
      if (q) this.btns.push({ x, y, w: 32, h: 32, act: () => { this.sel = q; sfx.click(); } });
    });
    const tl = this.totals();
    text(ctx, 'TOTAL BONUS', 12, 212, { size: 5, color: '#9fb0e0' });
    tl.slice(0, 8).forEach((l, i) => text(ctx, l, 12 + (i % 2) * 88, 223 + Math.floor(i / 2) * 9, { size: 4, color: '#d8dce8' }));

    // tabs
    TABS.forEach((tb, i) => {
      const x = GX + i * 47, hot = inRect(m.x, m.y, x, 32, 45, 14);
      button(ctx, tb === 'all' ? 'ALL' : SLOT_LABEL[tb], x, 32, 45, 14, { hot: hot || this.tab === tb, size: 4 });
      this.btns.push({ x, y: 32, w: 45, h: 14, act: () => { this.tab = tb; this.page = 0; sfx.click(); } });
    });
    // grid
    const L = this.list(), per = COLS * ROWS, pages = Math.max(1, Math.ceil(L.length / per));
    this.page = Math.min(this.page, pages - 1);
    for (let i = 0; i < per; i++) {
      const x = GX + (i % COLS) * (CELL + 2), y = GY + Math.floor(i / COLS) * (CELL + 2), q = L[this.page * per + i];
      const hot = inRect(m.x, m.y, x, y, CELL, CELL);
      frame(ctx, x, y, CELL, q ? ITEMS[q.id].r : null, hot, q && this.sel && this.sel.u === q.u);
      if (!q) continue;
      drawItemIcon(ctx, q.id, x + 2, y + 2, CELL - 4);
      if (this.equipped(q.u)) { ctx.fillStyle = '#7ad67a'; ctx.fillRect(x + CELL - 7, y + 2, 5, 5); }
      this.btns.push({ x, y, w: CELL, h: CELL, act: () => { this.sel = q; sfx.click(); } });
    }
    text(ctx, `${p.inv.length} ITEMS  PAGE ${this.page + 1}/${pages}`, GX, GY + ROWS * (CELL + 2) + 8, { size: 5, color: '#8a88a0' });
    if (pages > 1) {
      button(ctx, '<', GX + 150, GY + ROWS * (CELL + 2) + 1, 16, 12, { size: 5 }); this.btns.push({ x: GX + 150, y: GY + ROWS * (CELL + 2) + 1, w: 16, h: 12, act: () => { this.page = (this.page + pages - 1) % pages; } });
      button(ctx, '>', GX + 170, GY + ROWS * (CELL + 2) + 1, 16, 12, { size: 5 }); this.btns.push({ x: GX + 170, y: GY + ROWS * (CELL + 2) + 1, w: 16, h: 12, act: () => { this.page = (this.page + 1) % pages; } });
    }

    // details
    const dx = GX, dy = 208;
    ctx.fillStyle = '#1a1924'; ctx.fillRect(dx, dy, W - dx - 6, 56);
    if (this.sel && p.inv.includes(this.sel)) {
      const q = this.sel, it = ITEMS[q.id], eq = this.equipped(q.u);
      frame(ctx, dx + 4, dy + 4, 48, it.r); drawItemIcon(ctx, it.id, dx + 6, dy + 6, 44);
      text(ctx, it.name, dx + 58, dy + 14, { size: 7, color: RARITY_COL[it.r] });
      text(ctx, `${RARITY[it.r].label} ${SLOT_LABEL[it.slot]}${it.type ? ' - ' + it.type.toUpperCase() : ''}`, dx + 58, dy + 24, { size: 4, color: '#9fb0e0' });
      statLines(it.stats).forEach((l, i) => text(ctx, l, dx + 58 + (i % 2) * 70, dy + 35 + Math.floor(i / 2) * 9, { size: 4, color: l.startsWith('+') || l.startsWith('-0') || l.includes('CD') ? '#9fe0a0' : '#ff9a7a' }));
      const bx = W - 82;
      button(ctx, eq ? 'UNEQUIP' : 'EQUIP', bx, dy + 6, 70, 18, { hot: inRect(m.x, m.y, bx, dy + 6, 70, 18), size: 6 });
      this.btns.push({ x: bx, y: dy + 6, w: 70, h: 18, act: () => this.equip(q) });
      button(ctx, `SELL ${SELL[it.r]}`, bx, dy + 30, 70, 18, { hot: inRect(m.x, m.y, bx, dy + 30, 70, 18), size: 6, color: '#5a2a2a' });
      this.btns.push({ x: bx, y: dy + 30, w: 70, h: 18, act: () => this.sell(q) });
    } else text(ctx, 'SELECT AN ITEM', dx + 10, dy + 30, { size: 6, color: '#6a6880' });
    if (this.msgT > 0) text(ctx, this.msg, W - 100, 18, { size: 6, color: '#ffd04a', align: 'right' });

    button(ctx, 'BACK', W - 200, 4, 60, 18, { hot: inRect(m.x, m.y, W - 200, 4, 60, 18), size: 6 });
    this.btns.push({ x: W - 200, y: 4, w: 60, h: 18, act: () => G.go('lobby') });
    void t;
  }
  onKey(k) { if (k === 'Escape' || k === 'i' || k === 'b') this.G.go('lobby'); }
  onDown(x, y) { sfx.unlock(); const b = this.btns.slice().reverse().find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b) b.act(); }
}
