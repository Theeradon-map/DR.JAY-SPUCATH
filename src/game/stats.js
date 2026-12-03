import { LESSONS, SITUATIONS } from '../data/lessons.js';
import { finalScore, languageAverage } from './engine.js';

// Personal statistics kept in this browser. Pure functions, so they can be tested.
export const KEEP = 20;
export const emptyStats = () => ({ v: 1, games: 0, seconds: 0, bestStreak: 0, bestCombo: 0, bests: { short: null, full: null }, lessons: {}, recent: [] });

// The record key of a finished game: short, full, daily or practice.
export const kindOf = (g) => (g.mode === 'story' ? (g.plan === 'short' ? 'short' : 'full') : g.mode);

export function lessonScores(game) {
  const out = {};
  for (const l of LESSONS) {
    const r = game.results.filter((x) => SITUATIONS[x.id].lesson === l.id);
    if (r.length) out[l.id] = Math.round((r.reduce((a, x) => a + x.score, 0) / r.length) * 100);
  }
  return out;
}

export function summarize(game, at = new Date()) {
  return {
    at: at.toISOString(), kind: kindOf(game), lesson: game.mode === 'practice' ? game.lesson : null, date: game.date ?? null,
    score: finalScore(game).total, stars: game.stars, streak: game.bestStreak ?? 0, seconds: Math.round(game.elapsed ?? 0),
    language: Math.round(languageAverage(game) * 100),
    combo: Math.max(0, ...(game.nights ?? []).map((n) => n.rush?.best ?? 0)),
  };
}

// Adds one finished game. Returns the new statistics and what improved.
export function addGame(stats, game, at = new Date()) {
  const e = summarize(game, at);
  const s = { ...emptyStats(), ...stats, bests: { ...emptyStats().bests, ...stats.bests }, lessons: { ...stats.lessons } };
  const news = [];
  if ((e.kind === 'short' || e.kind === 'full') && (s.bests[e.kind] === null || e.score > s.bests[e.kind])) {
    if (s.bests[e.kind] !== null) news.push(e.kind);
    s.bests[e.kind] = e.score;
  }
  if (e.streak > s.bestStreak) {
    if (s.bestStreak > 0) news.push('streak');
    s.bestStreak = e.streak;
  }
  if (e.combo > s.bestCombo) {
    if (s.bestCombo > 0) news.push('combo');
    s.bestCombo = e.combo;
  }
  for (const [id, pct] of Object.entries(lessonScores(game))) {
    if (s.lessons[id] === undefined || pct > s.lessons[id]) {
      if (s.lessons[id] !== undefined) news.push(id);
      s.lessons[id] = pct;
    }
  }
  s.games += 1;
  s.seconds += e.seconds;
  s.recent = [e, ...s.recent].slice(0, KEEP);
  return { stats: s, news, entry: e };
}

// Carries scores from the older best score record into the new statistics.
export function fromOldBest(best) {
  const s = emptyStats();
  if (best?.short != null) s.bests.short = best.short;
  if (best?.story != null) s.bests.full = best.story;
  return s;
}
