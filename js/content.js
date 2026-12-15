// Game content data: zones, monsters, bosses, floor kinds, perks.

export const ZONES = [
  { name: 'MOON FOREST', g: ['#16301f', '#1c3a26', '#244a32'], tint: 'rgba(6,10,34,0.2)', deco: 'tree' },
  { name: 'DEAD SWAMP', g: ['#1d2a1c', '#26361f', '#314526'], tint: 'rgba(20,40,10,0.3)', deco: 'reed' },
  { name: 'RED DESERT', g: ['#4a3322', '#5a3f2a', '#6b4a30'], tint: 'rgba(70,20,0,0.22)', deco: 'cactus' },
  { name: 'FROZEN PEAKS', g: ['#2a3f5c', '#34506e', '#42607f'], tint: 'rgba(120,170,255,0.12)', deco: 'ice' },
  { name: 'EMBER CRATER', g: ['#2a1614', '#3a1c18', '#4a2420'], tint: 'rgba(255,80,0,0.14)', deco: 'lava' },
];
export const zoneOfFloor = (f) => ZONES[Math.min(4, Math.floor((Math.max(1, f) - 1) / 20))];

export const MON = {
  runner: { id: 'runner', hp: 1, speed: 46, r: 10, coins: 1, color: '#d8392b' },
  brute: { id: 'brute', hp: 4, speed: 22, r: 16, coins: 3, color: '#7a4fc7' },
  swift: { id: 'swift', hp: 1, speed: 96, r: 8, coins: 2, color: '#ffd04a' },
  splitter: { id: 'splitter', hp: 3, speed: 30, r: 13, coins: 3, color: '#3fb98a', split: 2 },
  armored: { id: 'armored', hp: 7, speed: 20, r: 15, coins: 5, color: '#8a93a8', armor: true },
  ghost: { id: 'ghost', hp: 3, speed: 34, r: 12, coins: 4, color: '#bdb0ff', ghost: true },
  target: { id: 'target', hp: 1, speed: 0, r: 11, coins: 2, color: '#ff7a1a', target: true },
  boss: { id: 'boss', hp: 30, speed: 14, r: 24, coins: 20, color: '#b3361f', dmg: 2, big: true },
};

export const BOSSES = [
  { id: 'king', name: 'BRUTE KING', color: '#b3361f' },
  { id: 'summoner', name: 'THE SUMMONER', color: '#7a2fb3', ability: 'summon' },
  { id: 'charger', name: 'IRON CHARGER', color: '#8a93a8', ability: 'dash' },
  { id: 'phantom', name: 'PHANTOM LORD', color: '#bdb0ff', ghost: true },
  { id: 'hive', name: 'HIVE MOTHER', color: '#3fb98a', hive: true },
];
export const bossForFloor = (f) => BOSSES[(Math.floor(f / 10) - 1 + 5) % 5];

export const KIND_LABEL = {
  standard: 'FLOOR', swarm: 'SWARM', ambush: 'AMBUSH', rush: 'SWIFT RUSH', splitter: 'SPLITTERS', ghost: 'GHOST HOUR',
  armor: 'ARMORED', target: 'TARGET PRACTICE', elite: 'ELITE', miniboss: 'MINI BOSS', boss: 'BOSS', fight: 'FIGHT',
};

export function floorKind(f) {
  if (f % 10 === 0) return 'boss';
  if (f % 5 === 0) return 'elite';
  const k = { 1: 'standard', 2: 'swarm', 3: 'target', 4: 'splitter', 6: 'ambush', 7: 'rush', 8: 'ghost', 9: 'armor' }[f % 10] || 'standard';
  const min = { target: 3, rush: 6, splitter: 12, armor: 14, ghost: 18 }[k] || 0;
  return f >= min ? k : 'standard';
}

// ---------------------------------------------------------------- Perks
export const RARITY = [
  { id: 'common', label: 'COMMON', mult: 1, color: '#c8c8d0', salvage: 8 },
  { id: 'rare', label: 'RARE', mult: 1.6, color: '#5aa8ff', salvage: 22 },
  { id: 'epic', label: 'EPIC', mult: 2.4, color: '#c070ff', salvage: 55 },
  { id: 'legend', label: 'LEGEND', mult: 3.6, color: '#ffb02e', salvage: 130 },
];
export const PERKS = [
  { id: 'sharp', label: 'SHARPSHOOTER', desc: (m) => `+${Math.round(3 * m)} HIT AREA`, apply: (B, m) => { B.pad += Math.round(3 * m); } },
  { id: 'pockets', label: 'DEEP POCKETS', desc: (m) => `+${Math.ceil(2 * m)} MAG SIZE`, apply: (B, m) => { B.mag += Math.ceil(2 * m); } },
  { id: 'skin', label: 'THICK SKIN', desc: (m) => `+${Math.floor(m)} MAX HP`, apply: (B, m) => { B.hpMax += Math.floor(m); } },
  { id: 'hunter', label: 'TREASURE HUNTER', desc: (m) => `+${Math.round(15 * m)}% COINS`, apply: (B, m) => { B.coin += 0.15 * m; } },
  { id: 'hands', label: 'FAST HANDS', desc: (m) => `-${(0.15 * m).toFixed(2)}S RELOAD`, apply: (B, m) => { B.reload += 0.15 * m; } },
  { id: 'scav', label: 'SCAVENGER', desc: (m) => `+${Math.round(10 * m)}% MATERIAL DROPS`, apply: (B, m) => { B.mat += 0.1 * m; } },
  { id: 'mastery', label: 'SKILL MASTERY', desc: (m) => `-${Math.round(6 * m)}% SKILL COOLDOWN`, apply: (B, m) => { B.cd += 0.06 * m; } },
  { id: 'crit', label: 'LUCKY SHOT', desc: (m) => `${Math.round(6 * m)}% DOUBLE DAMAGE`, apply: (B, m) => { B.crit += 0.06 * m; } },
  { id: 'rose', label: 'ROSE HEART', desc: (m) => `+${Math.floor(m)} HP +${Math.round(2 * m)} HIT AREA`, apply: (B, m) => { B.hpMax += Math.floor(m); B.pad += Math.round(2 * m); } },
  { id: 'onyx', label: 'ONYX EYE', desc: (m) => `${Math.round(9 * m)}% DOUBLE DAMAGE`, apply: (B, m) => { B.crit += 0.09 * m; } },
  { id: 'jade', label: 'JADE FORTUNE', desc: (m) => `+${Math.round(10 * m)}% COINS AND MATS`, apply: (B, m) => { B.coin += 0.1 * m; B.mat += 0.1 * m; } },
  { id: 'citrine', label: 'GOLD RUSH', desc: (m) => `+${Math.round(25 * m)}% COINS`, apply: (B, m) => { B.coin += 0.25 * m; } },
  { id: 'garnet', label: 'BLOOD GARNET', desc: (m) => `+${Math.round(12 * m)}% DAMAGE`, apply: (B, m) => { B.dmg += 0.12 * m; } },
  { id: 'frostbite', label: 'COLD FOCUS', desc: (m) => `-${(0.1 * m).toFixed(2)}S RELOAD -${Math.round(4 * m)}% CD`, apply: (B, m) => { B.reload += 0.1 * m; B.cd += 0.04 * m; } },
  { id: 'opal', label: 'PRISM OPAL', desc: (m) => `SMALL BONUS TO EVERYTHING`, apply: (B, m) => { B.dmg += 0.04 * m; B.crit += 0.02 * m; B.coin += 0.05 * m; B.pad += Math.round(m); } },
  { id: 'lava', label: 'LAVA CORE', desc: (m) => `+${Math.round(8 * m)}% DMG +${Math.round(4 * m)}% CRIT`, apply: (B, m) => { B.dmg += 0.08 * m; B.crit += 0.04 * m; } },
];
export const MAX_EQUIP = 3;
export const perkDef = (id) => PERKS.find((q) => q.id === id) || PERKS[0];

// bonus > 1 pushes the roll toward better rarities
export function rollPerk(bonus = 1) {
  const r = Math.random() * 100;
  const ri = r < 2 * bonus ? 3 : r < 12 * bonus ? 2 : r < 40 * bonus ? 1 : 0;
  const def = PERKS[Math.floor(Math.random() * PERKS.length)];
  return { u: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), id: def.id, r: ri };
}
