// Painted character sprite sheets (generated with Higgsfield): 4 walk frames x 2 rows per sheet.
// Row 0 faces the camera (looking left), row 1 faces away (looking right). Mirrored for the other side.
import { CHARACTERS, charDef } from './items.js';

const imgs = {};
function sheet(id) {
  const c = charDef(id);
  if (!imgs[c.id]) { const im = new Image(); im.src = c.sheet; imgs[c.id] = im; }
  const im = imgs[c.id];
  if (im.complete && im.naturalWidth) return im;
  if (im.complete && c.id !== 'scav') return sheet('scav'); // missing sheet -> default hero
  return null;
}
CHARACTERS.forEach((c) => sheet(c.id));

/** Draw a character with feet at (x, y). h = on-screen height in logical px. */
export function drawHero(ctx, x, y, { char = 'scav', dir = 'down', walk = 0, faceRight = false, h = 64, hue = 0, shadow = true } = {}) {
  if (shadow) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, y, h * 0.22, h * 0.07, 0, 0, 6.3); ctx.fill(); }
  const im = sheet(char); if (!im) return;
  const fw = im.naturalWidth / 4, fh = im.naturalHeight / 2;
  const row = dir === 'up' ? 1 : 0, f = walk ? Math.floor(walk * 8) % 4 : 0, w = h * fw / fh;
  const flip = row === 0 ? faceRight : !faceRight;
  ctx.save();
  if (hue) ctx.filter = `hue-rotate(${hue}deg) saturate(1.1)`;
  ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, f * fw, row * fh, fw, fh, -w / 2, -h, w, h);
  ctx.restore();
}
