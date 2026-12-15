// 100 equippable items (50 weapons + 50 wearables), selectable characters, and icon sheets.
// Icons come from generated sheets in assets/ (5x5 for items, 4x4 for stones and UI).
import { RARITY } from './content.js';

export const SLOTS = ['weapon', 'head', 'body', 'hands', 'feet'];
export const SLOT_LABEL = { weapon: 'WEAPON', head: 'HEAD', body: 'BODY', hands: 'HANDS', feet: 'FEET' };

// weapon archetypes -> stats added to the hunt bonus block B (dmg is +x to a base of 1, reload is seconds saved)
const WT = {
  pistol: { dmg: 0.0, mag: 0, reload: 0.25, crit: 0.02 }, smg: { dmg: -0.1, mag: 8, reload: 0.1, crit: 0 },
  shotgun: { dmg: 0.6, mag: -4, reload: -0.1, pad: 4 }, rifle: { dmg: 0.25, mag: 3, reload: 0, crit: 0.02 },
  sniper: { dmg: 1.0, mag: -5, reload: -0.2, crit: 0.12 }, heavy: { dmg: 0.1, mag: 18, reload: -0.4, crit: 0 },
  launcher: { dmg: 1.4, mag: -6, reload: -0.3, pad: 6 }, bow: { dmg: 0.5, mag: -3, reload: 0.1, crit: 0.08 },
  energy: { dmg: 0.45, mag: 4, reload: 0.15, crit: 0.04 }, exotic: { dmg: 0.8, mag: 2, reload: 0.1, crit: 0.08 },
};
const WEAPONS = [
  ['RUSTY PISTOL', 'pistol', 0], ['REVOLVER', 'pistol', 1], ['TWIN PISTOLS', 'pistol', 1], ['SCRAP SMG', 'smg', 0], ['COMPACT SMG', 'smg', 1],
  ['PUMP SHOTGUN', 'shotgun', 0], ['SAWED-OFF', 'shotgun', 0], ['AUTO SHOTGUN', 'shotgun', 2], ['ASSAULT RIFLE', 'rifle', 1], ['SCRAP RIFLE', 'rifle', 0],
  ['BULLPUP RIFLE', 'rifle', 1], ['BATTLE RIFLE', 'rifle', 2], ['LEVER RIFLE', 'rifle', 0], ['BOLT SNIPER', 'sniper', 1], ['ANTI-MAT SNIPER', 'sniper', 2],
  ['LASER SNIPER', 'sniper', 3], ['LIGHT MG', 'heavy', 1], ['MINIGUN', 'heavy', 2], ['GRENADE LAUNCHER', 'launcher', 1], ['ROCKET LAUNCHER', 'launcher', 2],
  ['CROSSBOW', 'bow', 0], ['COMPOUND BOW', 'bow', 1], ['NAIL GUN', 'smg', 0], ['FLAMETHROWER', 'heavy', 2], ['HARPOON GUN', 'launcher', 1],
  ['PLASMA PISTOL', 'energy', 1], ['PLASMA RIFLE', 'energy', 2], ['LASER PISTOL', 'energy', 1], ['LASER RIFLE', 'energy', 2], ['RAILGUN', 'sniper', 3],
  ['TESLA GUN', 'energy', 2], ['FREEZE RAY', 'energy', 2], ['ACID SPRAYER', 'heavy', 1], ['SONIC BLASTER', 'energy', 1], ['GAUSS PISTOL', 'pistol', 2],
  ['SMART RIFLE', 'rifle', 2], ['DRONE GUN', 'exotic', 2], ['BURST CARBINE', 'rifle', 1], ['MARKSMAN RIFLE', 'sniper', 1], ['DOUBLE BARREL', 'shotgun', 1],
  ['DRUM SHOTGUN', 'shotgun', 2], ['MICRO UZI', 'smg', 1], ['HAND CANNON', 'pistol', 2], ['FLARE GUN', 'launcher', 0], ['CHAIN GUN', 'heavy', 3],
  ['ARC CASTER', 'exotic', 3], ['VOID RIFLE', 'exotic', 3], ['NEON BLASTER', 'energy', 2], ['BONE RIFLE', 'exotic', 2], ['GOLDEN REVOLVER', 'pistol', 3],
];
// wearables: [name, slot, rarity, stats]
const GEAR = [
  ['GAS MASK', 'head', 0, { hpMax: 1 }], ['BEAK MASK', 'head', 1, { crit: 0.04 }], ['SKULL MASK', 'head', 1, { dmg: 0.1 }], ['WELDING MASK', 'head', 0, { hpMax: 1 }], ['TACTICAL HELMET', 'head', 1, { hpMax: 1, pad: 1 }],
  ['CYBER VISOR', 'head', 2, { pad: 3, crit: 0.03 }], ['DARK HOOD', 'head', 0, { crit: 0.03 }], ['GOGGLES CAP', 'head', 0, { pad: 2 }], ['HORNED HELMET', 'head', 2, { hpMax: 2 }], ['ONI MASK', 'head', 2, { dmg: 0.2 }],
  ['RIOT HELMET', 'head', 1, { hpMax: 2 }], ['NEON VISOR', 'head', 2, { pad: 3, coin: 0.1 }], ['SCRAP CROWN', 'head', 3, { coin: 0.3, crit: 0.05 }], ['LEATHER JACKET', 'body', 0, { hpMax: 1 }], ['SCRAP VEST', 'body', 0, { hpMax: 1 }],
  ['TATTERED PONCHO', 'body', 0, { coin: 0.05, hpMax: 1 }], ['TRENCH COAT', 'body', 1, { hpMax: 1, crit: 0.03 }], ['RIOT ARMOR', 'body', 2, { hpMax: 3 }], ['CYBER ARMOR', 'body', 2, { hpMax: 2, cd: 0.1 }], ['FUR CLOAK', 'body', 1, { hpMax: 2 }],
  ['KEVLAR VEST', 'body', 1, { hpMax: 2 }], ['HAZMAT SUIT', 'body', 1, { hpMax: 1, mat: 0.1 }], ['NINJA GARB', 'body', 2, { crit: 0.06, reload: 0.1 }], ['EXO CHEST', 'body', 3, { hpMax: 3, dmg: 0.15 }], ['NEON JACKET', 'body', 2, { coin: 0.15, hpMax: 1 }],
  ['BONE ARMOR', 'body', 2, { hpMax: 2, dmg: 0.1 }], ['GOLDEN ARMOR', 'body', 3, { hpMax: 3, coin: 0.2 }], ['SPIKED ARMOR', 'body', 2, { hpMax: 2, crit: 0.03 }], ['MEDIC COAT', 'body', 1, { hpMax: 1, cd: 0.1 }], ['FINGERLESS GLOVES', 'hands', 0, { reload: 0.1 }],
  ['COMBAT GLOVES', 'hands', 0, { reload: 0.1, pad: 1 }], ['POWER FIST', 'hands', 2, { dmg: 0.25 }], ['CLAW GAUNTLET', 'hands', 2, { crit: 0.06 }], ['TECH GAUNTLET', 'hands', 2, { cd: 0.15 }], ['BANDAGED HANDS', 'hands', 0, { hpMax: 1 }],
  ['SHOCK GLOVES', 'hands', 1, { dmg: 0.1, reload: 0.1 }], ['GOLDEN GLOVES', 'hands', 3, { reload: 0.3, coin: 0.1 }], ['BONE GAUNTLET', 'hands', 1, { dmg: 0.15 }], ['COMBAT BOOTS', 'feet', 0, { hpMax: 1 }], ['SNEAKERS', 'feet', 0, { pad: 1 }],
  ['SCRAP BOOTS', 'feet', 0, { hpMax: 1 }], ['JET BOOTS', 'feet', 2, { cd: 0.15 }], ['SPRING BOOTS', 'feet', 1, { pad: 2 }], ['COWBOY BOOTS', 'feet', 1, { crit: 0.03, coin: 0.05 }], ['HAZMAT BOOTS', 'feet', 1, { mat: 0.1 }],
  ['NINJA TABI', 'feet', 2, { crit: 0.05 }], ['FUR BOOTS', 'feet', 1, { hpMax: 1 }], ['MAG BOOTS', 'feet', 2, { hpMax: 1, pad: 2 }], ['NEON SNEAKERS', 'feet', 2, { coin: 0.15 }], ['GOLDEN BOOTS', 'feet', 3, { hpMax: 2, coin: 0.2 }],
];

const scale = (st, r) => { const m = [1, 1.4, 1.9, 2.6][r]; const o = {}; for (const k in st) o[k] = k === 'mag' || k === 'hpMax' || k === 'pad' ? Math.round(st[k] * (st[k] > 0 ? m : 1)) : +(st[k] * (st[k] > 0 ? m : 1)).toFixed(3); return o; };
export const ITEMS = [
  ...WEAPONS.map(([name, type, r], i) => ({ id: i, name, slot: 'weapon', type, r, stats: scale(WT[type], r), icon: ['w1', i] })),
  ...GEAR.map(([name, slot, r, st], i) => ({ id: 50 + i, name, slot, r, stats: scale(st, r), icon: [i < 25 ? 'g1' : 'g2', i % 25] })),
].map((it) => { if (it.icon[0] === 'w1' && it.id >= 25) it.icon = ['w2', it.id - 25]; return it; });
export const itemDef = (id) => ITEMS[id];

const STAT_TXT = { dmg: (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}% DMG`, mag: (v) => `${v >= 0 ? '+' : ''}${v} MAG`, reload: (v) => `${v >= 0 ? '-' : '+'}${Math.abs(v).toFixed(2)}S RELOAD`,
  crit: (v) => `+${Math.round(v * 100)}% CRIT`, pad: (v) => `+${v} AIM AREA`, hpMax: (v) => `+${v} HP`, coin: (v) => `+${Math.round(v * 100)}% COINS`, cd: (v) => `-${Math.round(v * 100)}% SKILL CD`, mat: (v) => `+${Math.round(v * 100)}% MATS` };
export const statLines = (st) => Object.entries(st).filter(([, v]) => v).map(([k, v]) => STAT_TXT[k](v));
export function applyStats(B, st) { for (const k in st) B[k] = (B[k] || 0) + st[k]; }

/** Random item drop: higher bonus -> rarer. */
export function rollItem(bonus = 1) {
  const x = Math.random() * bonus, r = x > 2.2 ? 3 : x > 1.4 ? 2 : x > 0.8 ? 1 : 0;
  const pool = ITEMS.filter((it) => it.r === r);
  return pool[Math.floor(Math.random() * pool.length)].id;
}

// characters: painted sprite sheets (4 walk frames x 2 rows), passive bonus
export const CHARACTERS = [
  { id: 'scav', name: 'SCAVENGER', sheet: 'assets/hero.png', fw: 121, fh: 200, passive: '+15% COINS', stats: { coin: 0.15 } },
  { id: 'gunslinger', name: 'GUNSLINGER', sheet: 'assets/char_gunslinger.png', fw: 121, fh: 200, passive: '-0.3S RELOAD', stats: { reload: 0.3 } },
  { id: 'heavy', name: 'HEAVY', sheet: 'assets/char_heavy.png', fw: 121, fh: 200, passive: '+2 MAX HP', stats: { hpMax: 2 } },
  { id: 'medic', name: 'TECH MEDIC', sheet: 'assets/char_medic.png', fw: 121, fh: 200, passive: '-20% SKILL CD', stats: { cd: 0.2 } },
  { id: 'ronin', name: 'CYBER RONIN', sheet: 'assets/char_ronin.png', fw: 121, fh: 200, passive: '+8% CRIT', stats: { crit: 0.08 } },
];
export const charDef = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];

// icon sheets
const SHEETS = { w1: ['assets/icons_weapons1.png', 5], w2: ['assets/icons_weapons2.png', 5], g1: ['assets/icons_gear1.png', 5], g2: ['assets/icons_gear2.png', 5], stone: ['assets/icons_stones.png', 4], ui: ['assets/icons_ui.png', 4] };
const imgs = {};
for (const k in SHEETS) { const im = new Image(); im.src = SHEETS[k][0]; imgs[k] = im; }
export const UI_ICON = { coin: 0, gem: 1, powder: 2, lead: 3, core: 4, standard: 5, pierce: 6, explosive: 7, frost: 8, heart: 9, shield: 10, skull: 11, trophy: 12, cog: 13, bag: 14, map: 15 };
export const STONE_ICON = { sharp: 0, pockets: 1, skin: 2, hunter: 3, hands: 4, scav: 5, mastery: 6, crit: 7, rose: 8, onyx: 9, jade: 10, citrine: 11, garnet: 12, frostbite: 13, opal: 14, lava: 15 };

/** Draw icon [sheet, index] into a box at (x, y) of size s. */
export function drawIcon(ctx, sheet, idx, x, y, s) {
  const im = imgs[sheet]; if (!im || !im.complete || !im.naturalWidth) return;
  const n = SHEETS[sheet][1], cw = im.naturalWidth / n, ch = im.naturalHeight / n;
  ctx.drawImage(im, (idx % n) * cw, Math.floor(idx / n) * ch, cw, ch, x, y, s, s);
}
export const drawItemIcon = (ctx, id, x, y, s) => { const it = ITEMS[id]; drawIcon(ctx, it.icon[0], it.icon[1], x, y, s); };
export const RARITY_COL = ['#9aa0aa', '#3f9fff', '#b45cff', '#ffb02e'];
export { RARITY };
