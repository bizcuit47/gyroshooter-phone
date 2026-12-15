// Procedural fire sprite sheet: FRAMES frames of FW x FH logical px, baked once at RES x resolution.
export const FRAMES = 8, FW = 24, FH = 40, RES = 4;
let sheet = null;

function flame(c, ph, halfW, top, col, k0) {
  const pts = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) { // left side, base -> tip
    const k = i / steps, y = FH - 2 - (FH - 2 - top) * k;
    pts.push([FW / 2 - halfW * Math.pow(1 - k, 0.7) + Math.sin(ph + k * 5 + k0) * 2.2 * k, y]);
  }
  for (let i = steps - 1; i >= 0; i--) { // right side, tip -> base
    const k = i / steps, y = FH - 2 - (FH - 2 - top) * k;
    pts.push([FW / 2 + halfW * Math.pow(1 - k, 0.7) + Math.sin(ph + k * 5 + k0 + 0.8) * 2.2 * k, y]);
  }
  c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
}

export function fireSheet() {
  if (sheet) return sheet;
  sheet = document.createElement('canvas');
  sheet.width = FW * FRAMES * RES; sheet.height = FH * RES;
  const c = sheet.getContext('2d');
  for (let f = 0; f < FRAMES; f++) {
    const ph = f / FRAMES * Math.PI * 2;
    c.save(); c.scale(RES, RES); c.translate(f * FW, 0);
    const g = c.createRadialGradient(FW / 2, FH - 8, 1, FW / 2, FH - 8, 14); g.addColorStop(0, 'rgba(255,140,40,0.45)'); g.addColorStop(1, 'rgba(255,140,40,0)');
    c.fillStyle = g; c.fillRect(0, 0, FW, FH);
    flame(c, ph, 9, 4 + Math.sin(ph) * 3, '#d8391a', 0);
    flame(c, ph + 1.3, 7.5, 9 + Math.sin(ph + 1) * 3, '#ff6a1a', 1);
    flame(c, ph + 2.1, 5.5, 16 + Math.sin(ph + 2) * 2.5, '#ffa52a', 2);
    flame(c, ph + 3.0, 3.5, 24 + Math.sin(ph + 3) * 2, '#ffd04a', 3);
    flame(c, ph + 3.6, 1.8, 30 + Math.sin(ph + 4), '#fff3c0', 4);
    // detached tongue
    const ty = 6 + ((f * 5) % FRAMES) * 1.5, tx = FW / 2 + Math.sin(ph * 2) * 4;
    c.fillStyle = '#ff6a1a'; c.beginPath(); c.moveTo(tx, ty - 4); c.lineTo(tx + 1.8, ty + 1); c.lineTo(tx - 1.8, ty + 1); c.fill();
    c.restore();
  }
  return sheet;
}

/** Draw an animated fire with its base centre at (x, y). */
export function drawFireSprite(ctx, x, y, t, scale = 1, phase = 0) {
  const s = fireSheet(), f = Math.floor((t * 12 + phase * FRAMES) % FRAMES);
  ctx.drawImage(s, f * FW * RES, 0, FW * RES, FH * RES, x - FW / 2 * scale, y - (FH - 2) * scale, FW * scale, FH * scale);
}
