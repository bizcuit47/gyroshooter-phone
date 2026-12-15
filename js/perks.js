import { C, rect, text, button, inRect } from './art.js';
import { saveProfile } from './save.js';
import { sfx } from './audio.js';
import { RARITY, perkDef, MAX_EQUIP } from './content.js';
import { drawIcon, STONE_ICON } from './items.js';

const W = 480, H = 270, PER_PAGE = 5;

export class Perks {
  constructor(G) { this.G = G; }
  enter() { this.page = 0; this.msg = ''; this.msgT = 0; }
  update(dt) { this.msgT = Math.max(0, this.msgT - dt); }

  sorted() {
    const p = this.G.profile;
    return p.perks.slice().sort((a, b) => b.r - a.r || a.id.localeCompare(b.id));
  }
  say(s) { this.msg = s; this.msgT = 2; }

  toggle(it) {
    const p = this.G.profile, i = p.equip.indexOf(it.u);
    if (i >= 0) p.equip.splice(i, 1);
    else if (p.equip.length >= MAX_EQUIP) { this.say('ALL SLOTS FULL'); sfx.empty(); return; }
    else p.equip.push(it.u);
    saveProfile(p); sfx.click();
  }
  salvage(it) {
    const p = this.G.profile, v = RARITY[it.r].salvage;
    p.perks = p.perks.filter((q) => q.u !== it.u); p.equip = p.equip.filter((u) => u !== it.u);
    p.coins += v; saveProfile(p); sfx.hit(); this.say(`SALVAGED +${v} COINS`);
  }

  draw(ctx) {
    const G = this.G, p = G.profile, m = G.input.pointer;
    rect(ctx, '#171a2e', 0, 0, W, H);
    rect(ctx, '#222846', 0, 0, W, 28);
    text(ctx, 'PERK STONES', W / 2, 19, { size: 11, color: C.gold, align: 'center' });
    text(ctx, `COINS ${p.coins}`, W - 10, 19, { size: 6, color: C.gold, align: 'right' });
    this.btns = [];
    text(ctx, `EQUIPPED ${p.equip.length}/${MAX_EQUIP}  (TAP TO REMOVE)`, 24, 42, { size: 6, color: '#9fb0e0' });
    for (let i = 0; i < MAX_EQUIP; i++) {
      const x = 24 + i * 148, y = 48, u = p.equip[i], it = u && p.perks.find((q) => q.u === u);
      rect(ctx, '#202544', x, y, 140, 34);
      if (it) {
        const r = RARITY[it.r], d = perkDef(it.id);
        rect(ctx, r.color, x, y, 3, 34);
        drawIcon(ctx, 'stone', STONE_ICON[it.id] || 0, x + 5, y + 3, 28);
        text(ctx, d.label, x + 36, y + 13, { size: 6, color: r.color });
        text(ctx, d.desc(r.mult), x + 36, y + 26, { size: 4, color: '#9fb0e0' });
        this.btns.push({ x, y, w: 140, h: 34, label: '', act: () => this.toggle(it), ghost: true });
      } else text(ctx, 'EMPTY SLOT', x + 70, y + 20, { size: 6, color: '#4a5380', align: 'center' });
    }
    const list = this.sorted(), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    this.page = Math.min(this.page, pages - 1);
    text(ctx, `BAG ${list.length}`, 24, 98, { size: 6, color: '#9fb0e0' });
    if (!list.length) text(ctx, 'NO PERKS YET - BEAT BOSSES, ELITES AND DUNGEONS', W / 2, 150, { size: 6, color: '#6f7fae', align: 'center' });
    list.slice(this.page * PER_PAGE, this.page * PER_PAGE + PER_PAGE).forEach((it, i) => {
      const y = 104 + i * 22, r = RARITY[it.r], d = perkDef(it.id), eq = p.equip.includes(it.u);
      rect(ctx, eq ? '#2a3358' : '#202544', 24, y, W - 48, 20);
      rect(ctx, r.color, 24, y, 3, 20);
      drawIcon(ctx, 'stone', STONE_ICON[it.id] || 0, 29, y + 1, 18);
      text(ctx, `${r.label} ${d.label}`, 52, y + 8, { size: 6, color: r.color });
      text(ctx, d.desc(r.mult), 52, y + 17, { size: 5, color: '#9fb0e0' });
      this.btns.push({ x: 318, y: y + 3, w: 62, h: 14, label: eq ? 'REMOVE' : 'EQUIP', size: 6, color: eq ? '#a8781d' : '#2f7a45', act: () => this.toggle(it) });
      this.btns.push({ x: 386, y: y + 3, w: 64, h: 14, label: `SELL ${r.salvage}`, size: 6, color: '#5a3a3a', act: () => this.salvage(it) });
    });
    if (pages > 1) {
      this.btns.push({ x: 24, y: 216, w: 20, h: 14, label: '<', size: 7, act: () => { this.page = (this.page + pages - 1) % pages; } });
      this.btns.push({ x: 90, y: 216, w: 20, h: 14, label: '>', size: 7, act: () => { this.page = (this.page + 1) % pages; } });
      text(ctx, `${this.page + 1}/${pages}`, 67, 226, { size: 6, align: 'center' });
    }
    this.btns.push({ x: 24, y: 238, w: 110, h: 22, label: 'BACK TO CAMP', size: 7, act: () => G.go('lobby') });
    this.btns.push({ x: 142, y: 238, w: 80, h: 22, label: 'SKILLS', size: 7, act: () => G.go('skills') });
    this.btns.forEach((b) => { if (!b.ghost) button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h), size: b.size, color: b.color }); });
    if (this.msgT > 0) text(ctx, this.msg, W - 24, 250, { size: 7, color: C.gold, align: 'right' });
  }

  onDown(x, y) { sfx.unlock(); const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b) b.act(); }
  onKey(k) { if (k === 'Escape') this.G.go('lobby'); }
}
