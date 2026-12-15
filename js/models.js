// Monster + boss models and isometric props, same angular 2-tone style as parts.js.
// Monsters use the parts.js design space (feet at 228,330). Props use px offsets around a ground anchor.
import { S, drawShapes, BASE_K } from './parts.js';

// Monster style: folk-horror ink creatures. Black round heads, red cloaks, cream fur, stick legs, antlers.
const LEGS = [S('212,262 220,262 218,330 208,330', 'b', 0, 'L'), S('236,262 244,262 248,330 238,330', 'b', 1, 'R')];
const EYE = (x, y, r) => [S([x, y, r], 'f'), S([x, y, r * 0.62], 'b')];
const FUR = S('174,198 184,170 198,186 208,162 220,184 232,160 244,184 256,162 266,186 280,170 284,200', 'f');

const BODY = {
  runner: [...LEGS,
    S('178,190 278,190 292,268 164,268', 'r'), S('228,190 278,190 292,268 228,268', 'r', 1), S('214,238 242,238 228,262', 'b'),
    FUR, S([180, 252, 8], 'b'), S([276, 252, 8], 'b'),
    S('206,92 196,58 186,62 184,42 194,52 198,36 204,56 214,88', 'b'), S('250,92 260,58 270,62 272,42 262,52 258,36 252,56 242,88', 'b'),
    S([228, 132, 48], 'b'), ...EYE(210, 136, 8), ...EYE(246, 136, 8)],
  brute: [S('200,272 222,272 222,330 196,330', 'b', 0, 'L'), S('198,300 222,300 222,308 198,308', 'f', 0, 'L'),
    S('236,272 258,272 262,330 236,330', 'b', 1, 'R'), S('236,300 260,300 260,308 236,308', 'f', 0, 'R'),
    S('150,150 306,150 316,270 228,292 140,270', 'b'), S('228,150 306,150 316,270 228,292', 'b', 1),
    S('168,156 288,156 228,252', 'r'), S('228,156 288,156 228,252', 'r', 1), S('212,190 244,190 228,216', 'b'),
    S('116,170 150,160 156,250 122,256', 'b', 1), S('118,204 152,200 152,210 118,214', 'f'), S('118,224 154,220 154,230 118,234', 'r'),
    S('306,160 340,170 334,256 300,250', 'b'), S('304,200 338,204 338,214 304,210', 'f'), S('302,220 338,224 338,234 302,230', 'r'),
    S('116,256 156,252 152,284 142,272 132,286 124,270', 'b'), S('300,252 340,256 332,270 324,286 314,272 304,284', 'b'),
    S('140,110 196,102 196,110 140,120', 'r'), S('262,102 318,96 318,104 262,112', 'r'),
    S('210,94 198,44 224,86', 'r'), S('226,92 232,30 242,90', 'r', 1), S('246,94 264,48 254,96', 'r'),
    S('194,92 262,92 268,150 228,164 188,150', 'b'), S('200,130 256,130 248,152 228,160 208,152', 'r', 1),
    S([242, 114, 10], 'f'), S([242, 114, 6], 'r'), S([242, 114, 2.5], 'b')],
  swift: [...LEGS, S('252,262 320,300 302,308 248,284', 'r', 1),
    S('176,190 262,170 302,226 272,288 200,292 166,250', 'b'), S('240,176 262,170 302,226 272,288 240,290', 'b', 1),
    S('186,236 232,224 236,234 190,248', 'r'), S('196,262 248,248 252,258 200,274', 'r'),
    S('230,98 238,36 248,100', 'b'), S('248,104 274,58 260,110', 'b'), S('214,102 206,56 228,100', 'b'),
    S([232, 140, 44], 'b'),
    S('198,126 116,104 196,146', 'b', 1), S('198,152 128,170 202,164', 'b', 1), S('198,138 136,136 198,156', 'r'),
    S([248, 130, 13], 'f'), S([248, 130, 8], 'r'), S([248, 130, 3.5], 'b')],
  splitter: [...LEGS,
    S('180,196 276,196 290,268 166,268', 'r'), S('228,196 276,196 290,268 228,268', 'r', 1), FUR,
    S('194,96 188,56 206,86', 'b'), S('226,86 234,34 246,88', 'b'), S('258,96 276,62 268,104', 'b'),
    S([176, 66, 6], 'b'), S([290, 54, 5], 'r'), S([214, 40, 4], 'b'),
    S([228, 142, 56], 'b'), S('198,150 258,150 248,186 208,186', 'r'),
    S('204,150 212,150 208,162', 'f'), S('220,150 228,150 224,164', 'f'), S('236,150 244,150 240,164', 'f'), S('216,186 224,186 220,176', 'f'), S('234,186 242,186 238,176', 'f'),
    S([206, 124, 7], 'f'), S([252, 124, 7], 'f')],
  armored: [...LEGS, S('290,120 296,120 300,330 294,330', 'b'), S('286,104 300,104 293,84', 'r'),
    S('190,188 266,188 282,262 264,252 250,270 238,256 226,272 214,256 200,268 182,262', 'r'), S('228,188 266,188 282,262 264,252 250,270 238,256 228,268', 'r', 1),
    S('220,188 236,188 240,250 228,262 216,250', 'b'), S('220,206 236,206 237,212 219,212', 'f'), S('218,224 238,224 239,230 217,230', 'f'),
    S('206,100 160,40 148,46 138,20 156,34 166,22 172,46 214,92', 'b'), S('250,100 296,40 308,46 318,20 300,34 290,22 284,46 242,92', 'b'),
    S('168,50 178,44 182,54 172,60', 'r'), S('288,50 278,44 274,54 284,60', 'r'),
    S([228, 128, 40], 'b'), S([228, 126, 16], 'f'), S([228, 126, 11], 'r'), S([228, 126, 5], 'b'),
    S([168, 232, 36], 'r'), S([168, 232, 30], 'b'), S('164,206 172,206 172,258 164,258', 'f'), S('142,228 194,228 194,236 142,236', 'f')],
  ghost: [S('216,262 222,262 220,330 214,330', 'b', 0, 'L'), S('234,262 240,262 244,330 238,330', 'b', 1, 'R'),
    S('204,190 252,190 264,272 192,272', 'r'), S('228,190 252,190 264,272 228,272', 'r', 1), S('216,210 240,210 228,240', 'b'),
    S('192,194 180,176 204,186 210,168 222,186 232,166 240,186 250,168 258,186 274,176 264,198', 'b'),
    S('214,112 196,62 178,42 186,38 202,56 224,106', 'b'), S('242,112 260,62 278,42 270,38 254,56 232,106', 'b'), S('222,108 216,40 226,16 234,40 236,108', 'b'),
    S([178, 40, 5], 'r'), S([278, 40, 5], 'r'), S([226, 14, 5], 'r'),
    S([228, 146, 32, 42], 'r'), S('228,104 260,146 228,188', 'r', 1),
    S('204,158 252,158 244,178 212,178', 'b'), S('208,160 214,170 220,160 226,170 232,160 238,170 244,160 248,160 244,166 212,166', 'f'),
    S([214, 136, 7], 'b'), S([242, 136, 7], 'b'), S([214, 136, 2.5], 'f'), S([242, 136, 2.5], 'f')],
  target: [S('222,226 234,226 236,330 220,330', 'b'), S('168,198 288,198 288,210 168,210', 'b', 1),
    S('194,148 262,148 270,244 186,244', 'f'), S('228,148 262,148 270,244 228,244', 'f', 1),
    S([228, 120, 28], 'f'), S([228, 196, 30], 'b'), S([228, 196, 22], 'r'), S([228, 196, 13], 'f'), S([228, 196, 5], 'r')],
};

const EXTRA = {
  crown: [S('190,96 196,50 212,80 228,36 244,80 260,50 266,96', 'g'), S('228,36 244,80 260,50 266,96 228,96', 'g', 1), S([228, 76, 6], 'r')],
  staff: [S('300,60 308,60 312,330 304,330', 'b'), S([304, 50, 16], 'g'), S([304, 50, 8], 'r'), S([150, 120, 10], 'g'), S([320, 160, 8], 'g'), S([136, 210, 7], 'g')],
  bull: [S('196,108 138,84 114,110 150,100 204,126', 'f'), S('260,108 318,84 342,110 306,100 252,126', 'f', 1)],
  spikes: [S('200,180 186,120 214,172', 'r'), S('256,180 270,120 242,172', 'r'), S('228,176 228,110 238,170', 'g')],
  holes: [S([196, 236, 8], 'g'), S([262, 230, 7], 'g'), S([228, 252, 6], 'g'), S([186, 212, 5], 'g'), S([272, 208, 6], 'g')],
};

const PAL = (r, b = '#17121a', f = '#efe2c8', g = '#e8b83a') => ({ r, b, f, g });

export const MONSTER_MODELS = {
  runner: { body: 'runner', size: 0.72, pal: PAL('#d8392b') },
  brute: { body: 'brute', size: 1.05, pal: PAL('#c8302a') },
  swift: { body: 'swift', size: 0.8, pal: PAL('#e0452e') },
  splitter: { body: 'splitter', size: 0.78, pal: PAL('#b8282a') },
  armored: { body: 'armored', size: 0.9, pal: PAL('#a8243a') },
  ghost: { body: 'ghost', size: 0.9, float: true, alpha: 0.85, pal: PAL('#e04a3a') },
  target: { body: 'target', size: 0.8, pal: PAL('#d8392b') },
  king: { body: 'brute', extra: 'crown', size: 1.6, pal: PAL('#d8392b') },
  summoner: { body: 'ghost', extra: 'staff', size: 1.5, float: true, pal: PAL('#8a2aa0') },
  charger: { body: 'brute', extra: 'bull', size: 1.55, lean: 0.12, pal: PAL('#e06a1a') },
  phantom: { body: 'swift', extra: 'spikes', size: 1.6, float: true, alpha: 0.9, pal: PAL('#2fb8a0', '#0e1418', '#d8f0e8', '#5ff0c8') },
  hive: { body: 'splitter', extra: 'holes', size: 1.5, pal: PAL('#c8901a') },
};

/** Draw a monster with feet at (x, y). t = time (s) for idle bob; hit flashes white. */
export function drawMonsterModel(ctx, x, y, type, { scale = 1, t = 0, hit = false, walk = 0, face = 1, shadow = true, rim = true } = {}) {
  const m = MONSTER_MODELS[type] || MONSTER_MODELS.runner;
  const k = BASE_K * scale * m.size;
  const pal = hit ? { r: '#ffffff', b: '#ffffff', f: '#ffffff', g: '#ffffff' } : m.pal;
  const st = walk ? Math.sin(walk * 12) : 0;
  const bob = m.float ? Math.sin(t * 3) * 8 - 18 : -Math.abs(st) * 5;
  ctx.save();
  ctx.translate(x, y); ctx.scale(k * face, k); ctx.translate(-228, -330);
  if (shadow) { ctx.fillStyle = 'rgba(8,10,24,0.45)'; ctx.beginPath(); ctx.ellipse(228, 334, m.float ? 50 : 70, 10, 0, 0, 6.2832); ctx.fill(); }
  ctx.translate(0, bob);
  if (m.lean) { ctx.translate(228, 330); ctx.rotate(m.lean); ctx.translate(-228, -330); }
  if (m.alpha) ctx.globalAlpha *= m.alpha;
  if (rim) { ctx.shadowColor = 'rgba(255,90,60,0.55)'; ctx.shadowBlur = 5; } // red rim so black ink reads on the night ground
  drawShapes(ctx, BODY[m.body], pal, true, st * 8);
  if (m.extra) drawShapes(ctx, EXTRA[m.extra], pal, true);
  ctx.restore();
}

// ---------------------------------------------------------------- iso props (px around ground anchor)
const PP = { wood: '#7a5238', wood2: '#4a3022', metal: '#8fa7b8', dark: '#12162a', glow: '#4fd6e0', fire: '#e8742a', fire2: '#ffc247', pine: '#245063', pine2: '#1b3a4a', cloth: '#c8472f', rug: '#a02e3c', rug2: '#7a2230', stone: '#4a5270', pad: '#5ac85a', crate: '#a0703a', white: '#ece4d4', gold: '#f0c04a' };
const cube = (w, d, h, key, ox = 0, oy = 0) => [ // iso box: w along +x/2 axis, d along -x/2 axis
  S(`${ox},${oy - h} ${ox + w},${oy - h - w / 2} ${ox + w - d},${oy - h - w / 2 - d / 2} ${ox - d},${oy - h - d / 2}`, key, -1),
  S(`${ox - d},${oy - h - d / 2} ${ox},${oy - h} ${ox},${oy} ${ox - d},${oy - d / 2}`, key, 1),
  S(`${ox},${oy - h} ${ox + w},${oy - h - w / 2} ${ox + w},${oy - w / 2} ${ox},${oy}`, key, 0),
];

export const PROP_MODELS = {
  campfire: [S([0, 2, 26, 9], 'stone', 1), S('-24,2 24,-6 26,1 -22,9', 'wood2'), S('-22,-6 24,4 22,10 -24,0', 'wood'),
    S('0,-44 16,-18 12,0 -12,0 -16,-18 -6,-30', 'fire'), S('0,-44 16,-18 12,0 0,0', 'fire', 1), S('0,-24 8,-10 5,0 -6,0 -8,-10', 'fire2')],
  rug: [S([0, 0, 92, 46], 'rug2'), S([0, 0, 74, 37], 'rug'), S([0, 0, 52, 26], 'rug2')],
  bench: [...cube(48, 44, 16, 'wood'), ...cube(16, 10, 4, 'metal', -10, -16)],
  crate: cube(22, 22, 22, 'crate'),
  console: [...cube(40, 18, 18, 'dark'), S('-14,-34 26,-54 26,-80 -14,-60', 'dark'), S('-10,-38 22,-54 22,-74 -10,-58', 'glow'), S('-10,-58 22,-74 22,-70 -10,-54', 'glow', -1)],
  rack: [...cube(14, 30, 70, 'dark'), S('2,-64 12,-69 12,-12 2,-7', 'glow', 1), S('4,-60 10,-63 10,-56 4,-53', 'fire2'), S('4,-44 10,-47 10,-40 4,-37', 'glow', -1)],
  door: [...cube(10, 8, 74, 'stone', -30, 0), ...cube(10, 8, 74, 'stone', 30, -30), S('-20,-74 30,-99 30,-30 -20,-5', 'dark'), S('-12,-60 22,-77 22,-34 -12,-17', 'fire', 2), S('-30,-84 40,-119 40,-104 -30,-69', 'stone', 1)],
  pine: [S([0, 2, 16, 6], 'dark'), S('-4,0 4,0 4,-14 -4,-14', 'wood2'), S('-22,-12 0,-62 22,-12', 'pine2'), S('-22,-12 0,-62 0,-12', 'pine'), S('-16,-40 0,-86 16,-40', 'pine2'), S('-16,-40 0,-86 0,-40', 'pine')],
  tent: [S('-36,0 0,-46 10,-14', 'cloth'), S('0,-46 40,-20 10,-14', 'cloth', 1), S('-36,0 10,-14 40,-20 4,10', 'cloth', 2), S('-12,-4 0,-24 4,-6', 'dark')],
  pad: [S('0,-20 40,0 0,20 -40,0', 'pad', 1), S('0,-14 28,0 0,14 -28,0', 'pad', -1)],
  board: [...cube(6, 0, 4, 'wood2', -36, 18), S('-40,-40 40,-80 40,-30 -40,10', 'wood'), S('-30,-34 -10,-44 -10,-24 -30,-14', 'gold'), S('0,-49 20,-59 20,-39 0,-29', 'cloth'), S('26,-62 36,-67 36,-47 26,-42', 'glow')],
  lamp: [S('-2,0 2,0 2,-60 -2,-60', 'metal', 1), S('-8,-60 8,-60 6,-74 -6,-74', 'dark'), S('-6,-62 6,-62 5,-72 -5,-72', 'fire2'), S([0, -66, 26], 'fire2')],
  rail: [S('-60,-14 60,46 60,50 -60,-10', 'metal', 1), S('-60,-30 -56,-28 -56,-6 -60,-8', 'metal'), S('-2,-1 2,1 2,24 -2,22', 'metal'), S('56,28 60,30 60,52 56,50', 'metal')],
};
const LAMP_GLOW = { lamp: 1 };

export function drawProp(ctx, x, y, name, { scale = 1, t = 0 } = {}) {
  const shapes = PROP_MODELS[name]; if (!shapes) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (name === 'campfire' || name === 'lamp') {
    const gy = name === 'lamp' ? -66 : -16, r = (name === 'lamp' ? 50 : 90) * (1 + Math.sin(t * 8) * 0.04);
    const g = ctx.createRadialGradient(0, gy, 2, 0, gy, r); g.addColorStop(0, 'rgba(255,170,70,0.45)'); g.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, gy, r, 0, 6.2832); ctx.fill();
  }
  const sh = LAMP_GLOW[name] ? shapes.filter((s) => !(s.circ && s.pts[2] === 26)) : shapes;
  if (name === 'campfire') { const f = 1 + Math.sin(t * 11) * 0.06; ctx.save(); drawShapes(ctx, sh.slice(0, 3), PP); ctx.translate(0, 0); ctx.scale(1, f); drawShapes(ctx, sh.slice(3), PP); ctx.restore(); }
  else drawShapes(ctx, sh, PP);
  ctx.restore();
}

/** Model sheet for review: monsters, bosses, props. */
export function renderModelSheet(px = 2, t = 0) {
  const cw = 130, ch = 180, cols = 7, rows = 4;
  const cv = document.createElement('canvas'); cv.width = cols * cw * px; cv.height = rows * ch * px;
  const c = cv.getContext('2d'); c.scale(px, px);
  c.fillStyle = '#1d2136'; c.fillRect(0, 0, cols * cw, rows * ch);
  const label = (s, col, row) => { c.fillStyle = '#9fb0e0'; c.font = '12px sans-serif'; c.textAlign = 'center'; c.fillText(s, col * cw + cw / 2, row * ch + ch - 6); };
  const mons = ['runner', 'brute', 'swift', 'splitter', 'armored', 'ghost', 'target'];
  mons.forEach((m, i) => { drawMonsterModel(c, i * cw + cw / 2, ch - 26, m, { scale: 4.4, t }); label(m, i, 0); });
  ['king', 'summoner', 'charger', 'phantom', 'hive'].forEach((m, i) => { drawMonsterModel(c, i * cw + cw / 2, 2 * ch - 26, m, { scale: 2.4, t }); label(m, i, 1); });
  const props = Object.keys(PROP_MODELS);
  props.forEach((p, i) => { const col = i % cols, row = 2 + Math.floor(i / cols); drawProp(c, col * cw + cw / 2, row * ch + ch - 50, p, { scale: p === 'rug' ? 0.6 : 1, t }); label(p, col, row); });
  return cv;
}
