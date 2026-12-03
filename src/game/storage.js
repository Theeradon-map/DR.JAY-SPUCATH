import { VERSION } from './engine.js';
import { addGame, emptyStats, fromOldBest } from './stats.js';

const KEY = 'hotel-english-manager';
function read(name, fallback) {
  try {
    const raw = localStorage.getItem(`${KEY}:${name}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function write(name, value) {
  try {
    if (value === null) localStorage.removeItem(`${KEY}:${name}`);
    else localStorage.setItem(`${KEY}:${name}`, JSON.stringify(value));
  } catch {
    // Private windows may block storage. The game still works without saving.
  }
}
export const loadGame = () => {
  const g = read('game', null);
  if (g?.v === 1 || g?.v === 2) return { plan: 'full', elapsed: 0, streak: 0, bestStreak: 0, ...g, v: VERSION };
  return g && g.v === VERSION ? g : null;
};
export const saveGame = (g) => write('game', g);
export const loadPrefs = () => ({ thai: true, sound: true, relaxed: false, player: '', hotel: 'Lantern Bay Hotel', ...read('prefs', {}) });
export const savePrefs = (p) => write('prefs', p);
export const loadBest = () => ({ story: null, short: null, daily: {}, ...read('best', {}) });
export function loadStats() {
  const s = read('stats', null);
  return s?.v === 1 ? { ...emptyStats(), ...s } : fromOldBest(loadBest());
}
export const clearStats = () => {
  write('stats', emptyStats());
  write('best', { story: null, short: null, daily: loadBest().daily });
};
export function recordGame(game) {
  const out = addGame(loadStats(), game);
  write('stats', out.stats);
  return out;
}
export function recordResult(mode, date, score, plan) {
  const best = loadBest();
  // The two game lengths are scored differently, so they keep separate records.
  const key = plan === 'short' ? 'short' : 'story';
  if (mode === 'story' && (best[key] === null || score > best[key])) best[key] = score;
  // Only the first daily attempt counts.
  if (mode === 'daily' && best.daily[date] === undefined) best.daily[date] = score;
  write('best', best);
  return best;
}
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
