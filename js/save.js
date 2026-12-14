const KEY = 'gyrocamp.profile.v1';

export const HAIR_COLORS = ['#2a1a12', '#6b3a1e', '#d9a441', '#c8402a', '#e8e8f0', '#3b6fd6'];
export const SKINS = ['#f2c9a0', '#e0a878', '#b9794c', '#7a4a2e'];
export const OUTFITS = ['#d85a30', '#3b8f5a', '#3b6fd6', '#8a4fc7', '#e0b02a', '#4a5568'];
export const HAIR_STYLES = ['SHORT', 'SPIKY', 'LONG'];
export const HATS = ['NONE', 'CAP', 'BEANIE'];

export function defaultProfile() {
  return {
    name: 'CAMPER' + Math.floor(Math.random() * 900 + 100), hair: 0, hairColor: 0, skin: 0, outfit: 0, hat: 0, level: 1,
    best: { clay: 0, range: 0, hunt: 0 },
    coins: 30,
    mats: { powder: 4, lead: 4, core: 1 },
    ammo: { pierce: 0, explosive: 0, frost: 0 },
    loadout: 'standard',
    skills: { focus: 0, blast: 0, shield: 0, pulse: 0 },
    tower: { best: 0 },
    dungeon: { cleared: 0 },
  };
}

function withDefaults(p) {
  const d = defaultProfile();
  const out = Object.assign(d, p);
  out.best = Object.assign(d.best, p.best);
  out.mats = Object.assign(defaultProfile().mats, p.mats);
  out.ammo = Object.assign(defaultProfile().ammo, p.ammo);
  out.skills = Object.assign(defaultProfile().skills, p.skills);
  out.tower = Object.assign(defaultProfile().tower, p.tower);
  out.dungeon = Object.assign(defaultProfile().dungeon, p.dungeon);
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
}

export function loadSetting(name, fallback) {
  try { const v = localStorage.getItem('gyrocamp.' + name); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
}
export function saveSetting(name, value) {
  try { localStorage.setItem('gyrocamp.' + name, JSON.stringify(value)); } catch (e) { /* ignore */ }
}
