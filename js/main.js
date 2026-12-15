import { Input } from './input.js';
import { loadProfile } from './save.js';
import { C, rect, text, button, inRect } from './art.js';
import { Title, Creator, Shoot } from './scenes.js';
import { Lobby } from './iso.js';
import { Bag } from './bag.js';
import { Hunt } from './hunt.js';
import { Bench } from './bench.js';
import { Skills } from './skills.js';
import { Perks } from './perks.js';
import { Cloud } from './cloud.js';

const W = 480, H = 270;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const SS = 3; canvas.width = W * SS; canvas.height = H * SS;
ctx.imageSmoothingEnabled = true;

// Normal scenes: fixed 480x270 letterboxed. Full scenes (scene.full): canvas fills the window,
// logical height stays 270 and logical width G.VW follows the window aspect.
let SC = SS, layoutKey = '';
function fit() {
  const full = !!(G.scene && G.scene.full), key = `${full}|${innerWidth}x${innerHeight}`;
  if (key === layoutKey) return; layoutKey = key;
  if (full) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
    canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
    SC = canvas.height / H; G.VW = canvas.width / SC;
  } else {
    canvas.width = W * SS; canvas.height = H * SS; SC = SS; G.VW = W;
    const s = Math.min(innerWidth / W, innerHeight / H);
    const k = s >= 1 ? Math.floor(s * 4) / 4 : s;
    canvas.style.width = Math.round(W * k) + 'px';
    canvas.style.height = Math.round(H * k) + 'px';
  }
  input.W = G.VW; ctx.imageSmoothingEnabled = true;
}
addEventListener('resize', () => { layoutKey = ''; fit(); });

const input = new Input(canvas, W, H);
const saved = loadProfile();
const G = {
  W, H, VW: W, ctx, input, t: 0,
  profile: saved, hasSavedProfile: !!saved,
  scenes: {}, scene: null, phoneOpen: false,
  go(name, opts = {}) {
    if (this.scene && this.scene.exit) this.scene.exit();
    this.scene = this.scenes[name];
    this.scene.enter(opts);
    fit();
  },
  openPhone() { this.phoneOpen = true; input.startPhoneHost(); },
};
G.scenes = { title: new Title(G), creator: new Creator(G), lobby: new Lobby(G), shoot: new Shoot(G), hunt: new Hunt(G), bench: new Bench(G), skills: new Skills(G), perks: new Perks(G), bag: new Bag(G) };
G.go('title');
Cloud.init(G);

function drawPhoneOverlay() {
  const ph = input.phone, m = input.pointer;
  rect(ctx, 'rgba(6,10,34,0.9)', 0, 0, W, H);
  text(ctx, 'PHONE AS GUN', W / 2, 30, { size: 12, color: C.gold, align: 'center' });
  const modules = input.qrModules();
  if (modules) {
    const n = modules.length, s = Math.max(2, Math.floor(150 / (n + 8))), size = (n + 8) * s, x0 = 60, y0 = 48;
    rect(ctx, '#ffffff', x0, y0, size, size);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (modules[r][c]) rect(ctx, '#000000', x0 + (c + 4) * s, y0 + (r + 4) * s, s, s);
  } else {
    text(ctx, ph.status === 'error' ? 'NO CONNECTION' : 'LOADING...', 135, 120, { size: 8, align: 'center' });
  }
  text(ctx, 'ROOM ' + (ph.room || '----'), 345, 70, { size: 14, color: C.gold, align: 'center' });
  const status = ph.status === 'connected' ? 'PHONE CONNECTED!' : ph.status === 'waiting' ? 'WAITING FOR PHONE' : ph.status === 'error' ? ph.error : 'STARTING...';
  text(ctx, status, 345, 92, { size: 7, color: ph.status === 'connected' ? '#7ad67a' : '#9fb0e0', align: 'center' });
  ['1. SCAN THE QR WITH YOUR PHONE', '2. TAP START, ALLOW MOTION', '3. AIM BY MOVING THE PHONE', '   FIRE BUTTON ON THE PHONE'].forEach((l, i) => text(ctx, l, 262, 118 + i * 14, { size: 6 }));
  button(ctx, 'CLOSE', W / 2 - 40, 224, 80, 22, { hot: inRect(m.x, m.y, W / 2 - 40, 224, 80, 22) });
}

input.onDown((x, y) => {
  if (G.phoneOpen) { if (inRect(x, y, W / 2 - 40, 224, 80, 22)) G.phoneOpen = false; return; }
  if (G.scene.onDown) G.scene.onDown(x, y);
});
input.onClick((x, y) => { if (!G.phoneOpen && G.scene.onClick) G.scene.onClick(x, y); });
input.onKey((k) => { if (G.phoneOpen) { if (k === 'Escape') G.phoneOpen = false; return; } if (G.scene.onKey) G.scene.onKey(k); });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; G.t += dt;
  if (!G.phoneOpen && G.scene.update) G.scene.update(dt); else if (G.scene.update && G.scene !== G.scenes.lobby) G.scene.update(dt);
  fit();
  ctx.setTransform(SC, 0, 0, SC, 0, 0);
  G.scene.draw(ctx);
  if (G.phoneOpen) drawPhoneOverlay();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__G = G;
