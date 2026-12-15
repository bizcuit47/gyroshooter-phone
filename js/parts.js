// Modular angular-flat character: every slot has several variants, drawn as 2-tone polygons.
// Design space = 460 x 340 units, feet centre at (228, 330). f = front view only, b = back view only.

export const ROBE = ['#ecd4a2', '#c9d6e3', '#9bc4a0', '#d9a0a0', '#7a6aa8', '#5a5a68', '#e2b45a', '#2f4f6f'];
export const TAB = ['#c8472f', '#3fa38c', '#d9a441', '#7a4fc0', '#2f6fd0', '#e8e8f0', '#d05a8a', '#2a2a38'];
export const TOP = ['#e58a3d', '#5a8a5a', '#4a6fb0', '#a04a4a', '#8a6aa8', '#d0b040', '#4a4a58', '#a07050'];
export const MASK = ['#efe2c2', '#d8dde6', '#8fb0a0', '#3d2a4c', '#6a4a34', '#c8a050'];

export const S = (pts, key, sh = 0, fl = '') => ({ pts: typeof pts === 'string' ? pts.split(' ').flatMap((q) => q.split(',').map(Number)) : pts, key, sh, fl, circ: typeof pts !== 'string' });

const HEAD = [
  ['BEAK', [S('168,70 262,46 272,100 234,128 218,152 204,164 196,120', 'mask'), S('234,128 272,100 262,48 240,80', 'mask', 1),
    S('168,70 196,120 204,164 156,108', 'metal', 0, 'f'), S([212, 98, 13], 'dark', 0, 'f'), S([212, 98, 8], 'eye', 0, 'f'), S([212, 98, 3.5], 'dark', 0, 'f')]],
  ['FOX', [S('180,96 190,44 220,96', 'mask'), S('276,96 266,44 236,96', 'mask', 1), S('180,96 276,96 262,162 228,180 194,162', 'mask'),
    S('228,96 276,96 262,162 228,180', 'mask', 1), S('196,122 214,126 208,134', 'dark', 0, 'f'), S('260,122 242,126 248,134', 'dark', 0, 'f'), S('216,144 240,144 228,162', 'dark', 0, 'f')]],
  ['SKULL', [S('184,80 272,80 276,134 252,150 252,170 204,170 204,150 180,134', 'mask'), S('228,80 272,80 276,134 252,150 252,170 228,170', 'mask', 1),
    S('198,104 218,104 218,124 198,124', 'dark', 0, 'f'), S('238,104 258,104 258,124 238,124', 'dark', 0, 'f'), S('204,108 214,108 214,118 204,118', 'glow', 0, 'f'), S('244,108 254,108 254,118 244,118', 'glow', 0, 'f'),
    S('212,150 218,150 218,166 212,166', 'dark', 0, 'f'), S('238,150 244,150 244,166 238,166', 'dark', 0, 'f')]],
  ['HOOD', [S('176,150 192,64 228,44 264,64 280,150 256,170 200,170', 'mask', 1), S('228,44 264,64 280,150 256,170 228,170', 'mask', 2),
    S('202,92 254,92 250,150 228,162 206,150', 'skin', 0, 'f'), S('228,92 254,92 250,150 228,162', 'skin', 1, 'f'), S('210,112 218,112 218,120 210,120', 'dark', 0, 'f'), S('238,112 246,112 246,120 238,120', 'dark', 0, 'f')]],
  ['HELM', [S('184,60 272,60 280,140 256,172 200,172 176,140', 'metal'), S('228,60 272,60 280,140 256,172 228,172', 'metal', 1),
    S('222,36 234,36 236,66 220,66', 'tab'), S('196,104 260,104 256,126 200,126', 'dark', 0, 'f'), S('204,112 252,112 252,118 204,118', 'glow', 0, 'f')]],
];

const HAT = [
  ['NONE', []],
  ['FEATHERS', [S('250,48 292,20 294,27 258,56', 'hat'), S('258,62 300,40 301,47 264,70', 'hat', 1), S('226,52 250,18 255,22 236,56', 'hat')]],
  ['HORNS', [S('188,74 160,40 156,14 182,40 204,64', 'hat'), S('268,74 296,40 300,14 274,40 252,64', 'hat', 1)]],
  ['CREST', [S('206,64 212,16 228,50 240,4 250,50 268,18 264,66', 'hat'), S('240,4 250,50 268,18 264,66 240,60', 'hat', 1)]],
  ['CONE', [S('176,76 228,-44 280,76 252,64 204,64', 'hat'), S('228,-44 280,76 252,64 228,64', 'hat', 1), S('158,80 298,80 282,92 174,92', 'hat', 2), S('196,70 260,70 258,78 198,78', 'tab')]],
  ['TASSELS', [S('244,98 250,98 251,130 245,130', 'tab'), S('256,92 262,92 263,118 257,118', 'tab', 1), S('240,94 266,88 266,94 240,100', 'metal')]],
];

const TOPS = [
  ['PONCHO', [S('196,172 282,172 294,218 186,218', 'top'), S('240,172 282,172 294,218 240,218', 'top', 1), S('268,164 302,174 284,192', 'metal')]],
  ['VEST', [S('204,174 274,174 280,214 198,214', 'top'), S('240,174 274,174 280,214 240,214', 'top', 1), S('186,170 212,166 210,186 188,188', 'top', 1), S('246,166 272,170 270,188 248,186', 'top', 2)]],
  ['ARMOR', [S('204,172 256,172 260,216 200,216', 'top'), S('230,172 256,172 260,216 230,216', 'top', 1), S('174,166 212,162 216,192 178,198', 'metal'), S('244,162 282,166 278,198 240,192', 'metal', 1)]],
  ['FUR', [S('190,184 282,184 290,222 188,222', 'top', 1), S('186,178 196,158 208,178 220,156 232,178 244,156 256,178 268,158 278,178 286,200 190,204', 'mask'), S('232,178 244,156 256,178 268,158 278,178 286,200 232,204', 'mask', 1)]],
];

const TABS = [
  ['NONE', []],
  ['TABARD', [S('222,185 254,185 260,300 238,316 216,300', 'tab'), S('238,185 254,185 260,300 238,316', 'tab', 1), S('238,266 248,280 238,294 228,280', 'dark'), S('238,272 243,280 238,288 233,280', 'eye')]],
  ['SCARF', [S('204,166 256,166 260,186 232,194 208,186', 'tab'), S('242,186 262,186 268,252 252,246 248,216', 'tab', 1), S('208,166 232,166 232,194 208,186', 'tab', 2)]],
  ['SASH', [S('196,176 216,168 274,250 254,260', 'tab'), S('216,168 274,250 254,260 232,214', 'tab', 1), S('248,246 270,244 272,266 250,268', 'metal')]],
  ['TIE', [S('216,185 240,185 246,302 228,316 210,300', 'tab'), S('228,185 240,185 246,302 228,316', 'tab', 1), S('220,262 228,276 236,262 236,284 228,292 220,284', 'glow')]],
];

const ROBES = [
  ['TATTERS', [S('188,205 272,205 284,282 270,288 256,280 240,292 226,282 210,292 196,282 182,288', 'robe'), S('230,205 272,205 284,282 270,288 256,280 240,292 230,284', 'robe', 1)]],
  ['LONG COAT', [S('184,205 272,205 290,326 166,326', 'robe'), S('228,205 272,205 290,326 228,326', 'robe', 1), S('184,205 272,205 272,214 184,214', 'wood')]],
  ['TUNIC', [S('194,205 262,205 274,252 182,252', 'robe'), S('228,205 262,205 274,252 228,252', 'robe', 1), S('194,205 262,205 262,216 194,216', 'wood')]],
  ['BELL', [S('204,205 252,205 288,304 168,304', 'robe'), S('228,205 252,205 288,304 228,304', 'robe', 1), S('176,282 280,282 288,304 168,304', 'robe', 2)]],
  ['NONE', [S('206,205 250,205 254,226 202,226', 'wood')]],
];

const LEGS = [
  ['TAPER', [S('208,265 226,265 214,330 202,330', 'legs', 0, 'L'), S('238,265 256,265 262,330 248,330', 'legs', 1, 'R')]],
  ['BOOTS', [S('208,265 226,265 218,330 202,330', 'legs', 0, 'L'), S('196,296 226,296 230,330 196,330', 'metal', 1, 'L'), S('238,265 256,265 262,330 248,330', 'legs', 1, 'R'), S('238,296 264,296 270,330 236,330', 'metal', 2, 'R')]],
  ['CUFFS', [S('208,265 226,265 214,330 202,330', 'legs', 0, 'L'), S('200,300 228,300 232,318 196,318', 'mask', 0, 'L'), S('238,265 256,265 262,330 248,330', 'legs', 1, 'R'), S('236,300 264,300 268,318 232,318', 'mask', 1, 'R')]],
];

const BACK = [
  ['NONE', []],
  ['CAPE', [S('190,172 266,172 296,306 160,306', 'tab', 1, 'f'), S('186,172 270,172 288,310 168,310', 'tab', 0, 'b'), S('228,172 270,172 288,310 228,310', 'tab', 1, 'b')]],
  ['PACK', [S('252,178 292,178 296,242 254,248', 'wood', 0, 'f'), S('252,178 292,178 296,200 254,200', 'wood', 1, 'f'), S('200,180 260,180 262,246 198,246', 'wood', 0, 'b'), S('230,180 260,180 262,246 230,246', 'wood', 1, 'b'), S('212,246 248,246 248,256 212,256', 'wood', 2, 'b')]],
  ['QUIVER', [S('258,146 272,154 298,236 284,242', 'wood', 1, 'f'), S('250,138 262,134 270,150 258,154', 'metal', 0, 'f'), S('212,150 226,142 252,226 238,234', 'wood', 1, 'b'), S('206,138 220,128 230,144 216,152', 'tab', 0, 'b')]],
];

const HAND = (x, y) => [S([x, y, 10], 'skin')];
const WEAPONS = [
  ['HOOK STAFF', [S('124,214 150,208 300,196 300,206 150,220 124,226', 'wood'), S('124,214 108,222 124,232 132,226', 'wood'), S('290,196 312,190 314,198 292,206', 'wood'), ...HAND(214, 216), ...HAND(272, 206)]],
  ['BOW', [S('292,120 330,170 332,236 292,286 304,236 304,170', 'wood'), S('290,122 294,122 294,284 290,284', 'metal', 1), ...HAND(284, 214), ...HAND(246, 220)]],
  ['RIFLE', [S('120,206 300,194 300,204 120,218', 'metal', 1), S('250,192 304,186 308,214 262,218', 'wood'), S('186,190 222,188 222,196 186,198', 'dark'), ...HAND(206, 216), ...HAND(262, 208)]],
  ['LANTERN', [S('298,110 306,110 308,330 300,330', 'wood'), S('284,122 320,122 324,164 280,164', 'metal', 1), S('290,132 314,132 316,156 288,156', 'fire'), S('296,114 308,114 304,122 300,122', 'metal'), ...HAND(302, 212), ...HAND(260, 222)]],
];

export const SLOTS = [
  { key: 'head', label: 'HEAD', data: HEAD }, { key: 'hat', label: 'HAT', data: HAT },
  { key: 'top', label: 'TOP', data: TOPS }, { key: 'tab', label: 'FRONT', data: TABS },
  { key: 'robe', label: 'ROBE', data: ROBES }, { key: 'legs', label: 'LEGS', data: LEGS },
  { key: 'back', label: 'BACK', data: BACK }, { key: 'weapon', label: 'WEAPON', data: WEAPONS },
];
export const COLORS = [
  { key: 'cMask', label: 'MASK', pal: MASK }, { key: 'cRobe', label: 'ROBE', pal: ROBE },
  { key: 'cTop', label: 'TOP', pal: TOP }, { key: 'cTab', label: 'ACCENT', pal: TAB },
];
export const slotName = (s, i) => s.data[i][0];

export function defaultLook() {
  const l = {}; SLOTS.forEach((s) => { l[s.key] = 0; }); COLORS.forEach((c) => { l[c.key] = 0; });
  l.tab = 1; l.hat = 1; return l;
}
export function randomLook() {
  const l = {}; SLOTS.forEach((s) => { l[s.key] = Math.floor(Math.random() * s.data.length); });
  COLORS.forEach((c) => { l[c.key] = Math.floor(Math.random() * c.pal.length); }); return l;
}
export function normalizeLook(l) {
  const d = defaultLook(); const o = {};
  SLOTS.forEach((s) => { const v = l && l[s.key]; o[s.key] = Number.isInteger(v) && v >= 0 && v < s.data.length ? v : d[s.key]; });
  COLORS.forEach((c) => { const v = l && l[c.key]; o[c.key] = Number.isInteger(v) && v >= 0 && v < c.pal.length ? v : 0; });
  return o;
}

export function shade(hex, n) {
  if (!n) return hex;
  const v = parseInt(hex.slice(1), 16); let r = v >> 16, g = (v >> 8) & 255, b = v & 255;
  if (n < 0) { r += (255 - r) * 0.25; g += (255 - g) * 0.25; b += (255 - b) * 0.25; } else { const k = n === 1 ? 0.78 : 0.58; r *= k; g *= k; b *= k; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

function palette(l) {
  return {
    mask: MASK[l.cMask], robe: ROBE[l.cRobe], top: TOP[l.cTop], tab: TAB[l.cTab], hat: TAB[l.cTab],
    metal: '#8fa7b8', wood: '#5a3328', legs: '#8a4a3a', skin: '#f0c09a', glow: '#4fe0c0', dark: '#2a1d28', fire: '#ffc247', eye: '#f0b24a',
  };
}

export function drawShapes(ctx, shapes, pal, front = true, lift = 0) {
  for (const s of shapes) {
    if (s.fl === 'f' && !front) continue;
    if (s.fl === 'b' && front) continue;
    ctx.fillStyle = shade(pal[s.key], s.sh);
    const dy = s.fl === 'L' ? -Math.max(0, lift) : s.fl === 'R' ? -Math.max(0, -lift) : 0;
    ctx.beginPath();
    if (s.circ && s.pts.length === 4) ctx.ellipse(s.pts[0], s.pts[1] + dy, s.pts[2], s.pts[3], 0, 0, 6.2832);
    else if (s.circ) ctx.arc(s.pts[0], s.pts[1] + dy, s.pts[2], 0, 6.2832);
    else { const p = s.pts; ctx.moveTo(p[0], p[1] + dy); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1] + dy); ctx.closePath(); }
    ctx.fill();
  }
}

export const BASE_K = 0.1; // design units -> game px at scale 1 (character ~30px tall)

/** Draw a character with feet at (x, y). dir 'down' = front, 'up' = back. */
export function drawChar(ctx, x, y, look, { dir = 'down', walk = 0, scale = 1, shadow = true } = {}) {
  const l = look || defaultLook(), pal = palette(l), front = dir !== 'up';
  const st = walk ? Math.sin(walk * 11) : 0, bob = walk ? -Math.abs(st) * 5 : 0, lift = st * 9;
  const k = BASE_K * scale;
  const part = (slot) => SLOTS.find((s) => s.key === slot).data[l[slot]][1];
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-228, -330);
  if (shadow) { ctx.fillStyle = 'rgba(8,10,24,0.45)'; ctx.beginPath(); ctx.ellipse(228, 336, 66, 9, 0, 0, 6.2832); ctx.fill(); }
  const legs = () => drawShapes(ctx, part('legs'), pal, front, lift);
  const upper = (fn) => { ctx.save(); ctx.translate(0, bob); fn(); ctx.restore(); };
  if (front) {
    upper(() => drawShapes(ctx, part('back'), pal, true));
    legs();
    upper(() => { ['robe', 'top', 'tab', 'head', 'hat', 'weapon'].forEach((s) => drawShapes(ctx, part(s), pal, true)); });
  } else {
    upper(() => drawShapes(ctx, part('weapon'), pal, false));
    legs();
    upper(() => { ['robe', 'top', 'head', 'hat', 'back'].forEach((s) => drawShapes(ctx, part(s), pal, false)); });
  }
  ctx.restore();
}

/** Sprite sheet: one row per slot (every variant on the default hero), then walk cycles front/back. */
export function renderSheet(cell = { w: 120, h: 180 }, px = 1) {
  const cols = Math.max(...SLOTS.map((s) => s.data.length), 8);
  const rows = SLOTS.length + 2 + 1;
  const cv = document.createElement('canvas'); cv.width = cols * cell.w * px; cv.height = rows * cell.h * px;
  const c = cv.getContext('2d'); c.scale(px, px);
  const sc = (cell.h - 22) / 340 / BASE_K;
  const put = (col, row, look, opt) => drawChar(c, col * cell.w + cell.w / 2, row * cell.h + cell.h - 12, look, { scale: sc, ...opt });
  SLOTS.forEach((s, r) => s.data.forEach((_, i) => put(i, r, { ...defaultLook(), [s.key]: i }, {})));
  const base = defaultLook();
  for (let i = 0; i < 8; i++) {
    put(i, SLOTS.length, base, { walk: i / 8 * 0.57 });
    put(i, SLOTS.length + 1, base, { walk: i / 8 * 0.57, dir: 'up' });
  }
  for (let i = 0; i < 8; i++) put(i, SLOTS.length + 2, randomLook(), {});
  return cv;
}
