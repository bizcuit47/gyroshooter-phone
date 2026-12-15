import { C, rect, text, button, inRect } from './art.js';
import { saveProfile } from './save.js';
import { sfx } from './audio.js';

const W = 480, H = 270;
export const MAX_LEVEL = 3;
export const UPGRADE_COST = [20, 45, 90];

// level 1..3 scales duration / cooldown
export const SKILLS = [
  { id: 'focus', key: '1', label: 'FOCUS', color: '#9fd0ff', desc: (l) => `SLOW ALL MONSTERS ${3 + l}S`, dur: (l) => 3 + l, cd: (l) => 28 - 3 * l },
  { id: 'blast', key: '2', label: 'BLAST', color: '#ff9a2e', desc: () => 'NEXT SHOT EXPLODES', dur: () => 0, cd: (l) => 22 - 2 * l },
  { id: 'shield', key: '3', label: 'SHIELD', color: '#7ad67a', desc: (l) => `BLOCK HITS FOR ${3 + l}S`, dur: (l) => 3 + l, cd: (l) => 30 - 3 * l },
  { id: 'pulse', key: '4', label: 'PULSE', color: '#d8a0ff', desc: (l) => `STUN ALL ${(1 + 0.5 * l).toFixed(1)}S AND PUSH BACK`, dur: (l) => 1 + 0.5 * l, cd: (l) => 26 - 3 * l },
];

export class Skills {
  constructor(G) { this.G = G; }
  enter() { this.msg = ''; this.msgT = 0; }
  update(dt) { this.msgT = Math.max(0, this.msgT - dt); }

  upgrade(s) {
    const p = this.G.profile, lv = p.skills[s.id];
    if (lv >= MAX_LEVEL) return;
    const cost = UPGRADE_COST[lv];
    if (p.coins < cost) { this.msg = 'NOT ENOUGH COINS'; this.msgT = 2; sfx.empty(); return; }
    p.coins -= cost; p.skills[s.id] = lv + 1; saveProfile(p); sfx.hit();
    this.msg = lv === 0 ? s.label + ' LEARNED' : s.label + ' LEVEL ' + (lv + 1); this.msgT = 2;
  }

  draw(ctx) {
    const G = this.G, p = G.profile, m = G.input.pointer;
    rect(ctx, '#171a2e', 0, 0, W, H);
    rect(ctx, '#222846', 0, 0, W, 30);
    text(ctx, 'CAMP SKILLS', W / 2, 20, { size: 11, color: C.gold, align: 'center' });
    rect(ctx, 'rgba(8,12,34,0.7)', 8, 36, W - 16, 18);
    text(ctx, `COINS ${p.coins}`, W / 2, 48, { size: 7, color: C.gold, align: 'center' });
    this.btns = [];
    SKILLS.forEach((s, i) => {
      const y = 62 + i * 40, lv = p.skills[s.id];
      rect(ctx, '#202544', 24, y, W - 48, 34);
      rect(ctx, s.color, 24, y, 4, 34);
      text(ctx, `${s.key}  ${s.label}`, 38, y + 13, { size: 8, color: s.color });
      text(ctx, s.desc(Math.max(1, lv)), 38, y + 26, { size: 6, color: '#9fb0e0' });
      for (let k = 0; k < MAX_LEVEL; k++) rect(ctx, k < lv ? s.color : '#33395c', 270 + k * 14, y + 10, 10, 10);
      const maxed = lv >= MAX_LEVEL, cost = UPGRADE_COST[lv] || 0, ok = !maxed && p.coins >= cost;
      this.btns.push({ x: 332, y: y + 8, w: 122, h: 18, size: 6, label: maxed ? 'MAX LEVEL' : `${lv === 0 ? 'LEARN' : 'UPGRADE'} ${cost}`, color: maxed ? '#3a3a48' : ok ? '#2f7a45' : '#5a3a3a', act: () => this.upgrade(s) });
    });
    this.btns.push({ x: 24, y: 232, w: 100, h: 22, label: 'BACK TO CAMP', size: 7, act: () => G.go('lobby') });
    this.btns.push({ x: 132, y: 232, w: 100, h: 22, label: `PERKS ${p.perks.length}`, size: 7, act: () => G.go('perks') });
    this.btns.forEach((b) => button(ctx, b.label, b.x, b.y, b.w, b.h, { hot: inRect(m.x, m.y, b.x, b.y, b.w, b.h), size: b.size, color: b.color }));
    text(ctx, 'USE SKILLS IN HUNT AND TOWER (KEYS 1-4 OR TAP THE BUTTONS)', W / 2, 224, { size: 6, color: '#8fa0d0', align: 'center' });
    if (this.msgT > 0) text(ctx, this.msg, W / 2, 246, { size: 8, color: C.gold, align: 'center' });
  }

  onDown(x, y) { sfx.unlock(); const b = this.btns.find((q) => inRect(x, y, q.x, q.y, q.w, q.h)); if (b) b.act(); }
  onKey(k) { if (k === 'Escape') this.G.go('lobby'); }
}
