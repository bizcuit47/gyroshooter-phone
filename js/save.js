import { defaultLook, normalizeLook } from './parts.js';
const KEY = 'gyrocamp.profile.v1';

export const HAIR_COLORS = ['#2a1a12', '#6b3a1e', '#d9a441', '#c8402a', '#e8e8f0', '#3b6fd6'];
export const SKINS = ['#f2c9a0', '#e0a878', '#b9794c', '#7a4a2e'];
export const OUTFITS = ['#d85a30', '#3b8f5a', '#3b6fd6', '#8a4fc7', '#e0b02a', '#4a5568'];
export const HAIR_STYLES = ['SHORT', 'SPIKY', 'LONG'];
export const HATS = ['NONE', 'CAP', 'BEANIE'];

export function defaultProfile() {
  return {
    name: 'CAMPER' + Math.floor(Math.random() * 900 + 100), hair: 0, hairColor: 0, skin: 0, outfit: 0, hat: 0, level: 1, look: defaultLook(),
    best: { clay: 0, range: 0, hunt: 0 },
    coins: 30,
    mats: { powder: 4, lead: 4, core: 1 },
    ammo: { pierce: 0, explosive: 0, frost: 0 },
    loadout: 'standard',
    skills: { focus: 0, blast: 0, shield: 0, pulse: 0 },
    tower: { best: 0 },
    dungeon: { cleared: 0 },
    perks: [], equip: [],
    char: 'scav',
    inv: [{ u: 'i0', id: 0 }, { u: 'i1', id: 50 }, { u: 'i2', id: 63 }, { u: 'i3', id: 79 }, { u: 'i4', id: 88 }],
    gear: { weapon: 'i0', head: 'i1', body: 'i2', hands: 'i3', feet: 'i4' },
  };
}

export function normalizeProfile(p) { return withDefaults(p || {}); }

let saveHook = null;
export function setSaveHook(fn) { saveHook = fn; }

function withDefaults(p) {
  const d = defaultProfile();
  const out = Object.assign(d, p);
  out.best = Object.assign(d.best, p.best);
  out.mats = Object.assign(defaultProfile().mats, p.mats);
  out.ammo = Object.assign(defaultProfile().ammo, p.ammo);
  out.skills = Object.assign(defaultProfile().skills, p.skills);
  out.tower = Object.assign(defaultProfile().tower, p.tower);
  out.dungeon = Object.assign(defaultProfile().dungeon, p.dungeon);
  out.look = normalizeLook(out.look);
  if (!Array.isArray(out.inv)) out.inv = d.inv;
  out.inv = out.inv.filter((q) => q && Number.isInteger(q.id) && q.id >= 0 && q.id < 100);
  out.gear = Object.assign({}, (p && p.gear) || d.gear);
  for (const k of Object.keys(out.gear)) if (!out.inv.some((q) => q.u === out.gear[k])) delete out.gear[k];
  if (typeof out.char !== 'string') out.char = 'scav';
  if (!Array.isArray(out.perks)) out.perks = [];
  if (!Array.isArray(out.equip)) out.equip = [];
  out.equip = out.equip.filter((u) => out.perks.some((q) => q.u === u)).slice(0, 3);
  return out;
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return withDefaults(JSON.parse(raw));
  } catch (e) { return null; }
}

export function saveProfile(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* storage blocked: play without saving */ }
  if (saveHook) saveHook(p);
}

export function loadSetting(name, fallback) {
  try { const v = localStorage.getItem('gyrocamp.' + name); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
}
export function saveSetting(name, value) {
  try { localStorage.setItem('gyrocamp.' + name, JSON.stringify(value)); } catch (e) { /* ignore */ }
}
