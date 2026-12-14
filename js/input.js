import { orientationToAim, wrap180 } from './gyro.js';
import { loadSetting, saveSetting } from './save.js';

const ICE = { config: { iceServers: [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turns:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' },
] } };
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = () => reject(new Error('load ' + src));
    document.head.appendChild(s);
  });
}

export class Input {
  constructor(canvas, W, H) {
    this.canvas = canvas; this.W = W; this.H = H;
    this.pointer = { x: W / 2, y: H / 2, down: false, inside: false };
    this.keys = new Set();
    this.handlers = { down: [], key: [], click: [], phone: [] };
    this.gyroError = '';
    this.isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;

    // aim state (degrees, relative to the recentered direction)
    this.sens = loadSetting('sens', 1);
    this.invYaw = loadSetting('invYaw', false);
    this.invPitch = loadSetting('invPitch', false);
    this.gyroOn = false;          // this device's own sensor
    this.raw = null;              // last {yaw,pitch} absolute
    this.origin = { yaw: 0, pitch: 0 };
    this.needsOrigin = true;

    // phone link (phone as a remote gun)
    this.phone = { status: 'off', room: '', url: '', peer: null, ev: null, error: '' };
    this.onPhoneEvent = null;

    this._bind();
  }

  _bind() {
    const c = this.canvas;
    const map = (e) => {
      const r = c.getBoundingClientRect();
      this.pointer.x = (e.clientX - r.left) / r.width * this.W;
      this.pointer.y = (e.clientY - r.top) / r.height * this.H;
    };
    c.addEventListener('pointerdown', (e) => {
      map(e); this.pointer.down = true; this.pointer.inside = true;
      this.handlers.down.forEach((h) => h(this.pointer.x, this.pointer.y, e));
    });
    c.addEventListener('click', (e) => {
      map(e);
      this.handlers.click.forEach((h) => h(this.pointer.x, this.pointer.y, e));
    });
    c.addEventListener('pointermove', (e) => { map(e); this.pointer.inside = true; });
    c.addEventListener('pointerleave', () => { this.pointer.inside = false; });
    window.addEventListener('pointerup', () => { this.pointer.down = false; });
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (e.repeat) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      this.keys.add(k);
      this.handlers.key.forEach((h) => h(k));
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
    c.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  onDown(h) { this.handlers.down.push(h); }
  onKey(h) { this.handlers.key.push(h); }
  onClick(h) { this.handlers.click.push(h); }
  clearHandlers() { this.handlers.down.length = 0; this.handlers.key.length = 0; }

  // ------------------------------------------------------------- own gyro
  async enableGyro() {
    if (this.gyroOn) return true;
    this.gyroError = '';
    if (typeof DeviceOrientationEvent === 'undefined') { this.gyroError = 'NO MOTION SENSOR IN THIS BROWSER'; return false; }
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== 'granted') { this.gyroError = 'MOTION ACCESS DENIED - ALLOW IT IN BROWSER SETTINGS'; return false; }
      }
    } catch (e) { this.gyroError = 'COULD NOT ENABLE MOTION: ' + e; return false; }
    window.addEventListener('deviceorientation', (e) => {
      if (e.alpha === null && e.beta === null) return;
      const ang = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0);
      this._setRaw(orientationToAim(e.alpha || 0, e.beta || 0, e.gamma || 0, (ang + 360) % 360));
    }, true);
    this.gyroOn = true;
    this.gyroSince = performance.now();
    this.needsOrigin = true;
    return true;
  }

  _setRaw(a) { this.raw = a; }

  recenter() { this.needsOrigin = true; }

  /** 'phone' | 'gyro' | 'mouse' */
  get mode() {
    return 'mouse'; // click / tap aiming (gyro and phone-link code kept dormant below)
  }

  /** Aim offset in degrees from the recentered direction (right/up positive). */
  aim() {
    if (!this.raw) return { yaw: 0, pitch: 0 };
    if (this.needsOrigin) { this.origin = { yaw: this.raw.yaw, pitch: this.raw.pitch }; this.needsOrigin = false; }
    return {
      yaw: wrap180(this.raw.yaw - this.origin.yaw) * this.sens * (this.invYaw ? -1 : 1),
      pitch: (this.raw.pitch - this.origin.pitch) * this.sens * (this.invPitch ? -1 : 1),
    };
  }

  setSens(v) { this.sens = Math.max(0.3, Math.min(3, v)); saveSetting('sens', this.sens); }
  toggleInvYaw() { this.invYaw = !this.invYaw; saveSetting('invYaw', this.invYaw); }
  toggleInvPitch() { this.invPitch = !this.invPitch; saveSetting('invPitch', this.invPitch); }

  // ------------------------------------------------------------- phone link
  async startPhoneHost() {
    const p = this.phone;
    if (p.status !== 'off' && p.status !== 'error') return;
    p.status = 'starting'; p.error = '';
    try {
      if (!window.Peer) await loadScript('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js');
      if (!window.qrcode) loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js').catch(() => {});
    } catch (e) { p.status = 'error'; p.error = 'no internet?'; return; }

    let room = '';
    for (let i = 0; i < 4; i++) room += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    p.room = room;
    p.url = new URL('controller/', location.href).href + '?room=' + room;
    const peer = new Peer('gyroshooter-' + room, ICE);
    p.peer = peer;
    peer.on('open', () => { if (p.status === 'starting') p.status = 'waiting'; });
    peer.on('error', (e) => {
      if (e && e.type === 'unavailable-id') { p.status = 'off'; this.startPhoneHost(); return; }
      if (p.status !== 'connected') { p.status = 'error'; p.error = String((e && e.type) || e); }
    });
    peer.on('connection', (conn) => {
      conn.on('open', () => { if (conn.label === 'ev') { p.ev = conn; p.status = 'connected'; this.needsOrigin = true; } });
      conn.on('data', (d) => {
        if (conn.label === 'gy') {
          if (d && typeof d.a === 'number') this._setRaw(orientationToAim(d.a, d.b, d.g, d.s || 0));
        } else if (d && d.t) {
          if (d.t === 'h') this.sendPhone({ t: 'ready' });
          else if (this.onPhoneEvent) this.onPhoneEvent(d.t);
        }
      });
      conn.on('close', () => { if (p.ev === conn) { p.ev = null; p.status = 'waiting'; } });
    });
  }

  sendPhone(obj) { const e = this.phone.ev; if (e && e.open) e.send(obj); }

  qrModules() {
    if (!window.qrcode || !this.phone.url) return null;
    const qr = window.qrcode(0, 'M'); qr.addData(this.phone.url); qr.make();
    const n = qr.getModuleCount(); const rows = [];
    for (let r = 0; r < n; r++) { const row = []; for (let c = 0; c < n; c++) row.push(qr.isDark(r, c)); rows.push(row); }
    return rows;
  }
}
