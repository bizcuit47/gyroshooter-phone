let ac = null;
function ctx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function noise(dur, vol, freq) {
  const c = ctx(); if (!c) return;
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(c.destination); src.start();
}

function tone(freq, dur, vol, type = 'square', slide = 0) {
  const c = ctx(); if (!c) return;
  const o = c.createOscillator(); o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  const g = c.createGain(); g.gain.value = vol;
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}

export const sfx = {
  unlock() { ctx(); },
  shot() { noise(0.16, 0.5, 2600); tone(140, 0.1, 0.15, 'square', -80); },
  hit() { tone(880, 0.12, 0.12, 'square', 400); },
  empty() { tone(200, 0.05, 0.1, 'square'); },
  reload() { tone(300, 0.07, 0.1); setTimeout(() => tone(420, 0.09, 0.1), 160); },
  click() { tone(520, 0.04, 0.08); },
  boss() { tone(70, 0.6, 0.3, 'sawtooth', -30); noise(0.5, 0.35, 500); },
  perk() { [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.12, 0.1, 'triangle'), i * 70)); },
  split() { noise(0.12, 0.25, 1800); tone(300, 0.08, 0.08, 'square', 200); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, 0.12), i * 110)); },
};
