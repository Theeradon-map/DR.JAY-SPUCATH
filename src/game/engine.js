import { LESSONS, SITUATIONS, SKILLS } from '../data/lessons.js';
import { ACTIONS, EVENTS, GIFTS, PRICES, UPGRADES } from '../data/actions.js';

export const VERSION = 3;
export const WAGE = 450;
export const HIRE_COST = 900;
export const MAX_STAFF = 8;
export const CREDIT_LIMIT = -2000;
export const MISTAKE_COST = 150;
export const TIP = 40;
export const RUSH_CAP = 800;
export const UTILITY = 250;
export const DINING_BONUS = 70;
const LINEN = 80;
const FOOD = 120;

// ---------- seeded randomness ----------
export function hash(str) {
  let h = 2166136261;
  for (const ch of String(str)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}
export function rng(seed) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(list, seed) {
  const r = rng(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------- setup ----------
export function dailyDeck(date) {
  // One situation for each listening and language lesson mix, the same for everyone on that date.
  const pools = shuffle(LESSONS, `lessons${date}`).slice(0, 6);
  return pools.map((l) => shuffle(l.situations, `${date}${l.id}`)[0].id);
}

// The short game covers all seven lessons in four days, three guests a day.
export const SHORT_DAYS = [[0, 1], [2, 3], [4], [5, 6]];
export function shortDeck(seed, day) {
  const pool = shuffle(SHORT_DAYS[day].flatMap((i) => LESSONS[i].situations), `short${seed}${day}`);
  const deck = [pool.find((x) => x.type === 'listen')];
  for (const i of SHORT_DAYS[day]) deck.push(pool.find((x) => !deck.includes(x) && x.type !== 'listen' && LESSONS[i].situations.includes(x)));
  while (deck.length < 3) deck.push(pool.find((x) => !deck.includes(x) && x.type !== 'listen'));
  return shuffle(deck.map((x) => x.id), `${seed}s${day}`);
}

export function newGame({ mode = 'story', plan = 'full', hotel, player, seed, lesson = 0, date = null }) {
  const single = mode !== 'story';
  const short = !single && plan === 'short';
  const base = {
    v: VERSION, mode, plan: short ? 'short' : 'full', elapsed: 0, hotel, player, date,
    seed: String(seed), day: 0, totalDays: single ? 1 : short ? SHORT_DAYS.length : 7, lesson,
    phase: 'morning', budget: short ? 8000 : 6000, rep: 50, stars: 2, rooms: 6,
    linen: 4, food: 4, staff: short ? 3 : 4,
    alloc: { front: 1, house: 1, kitchen: 1, maint: short ? 0 : 1 },
    price: 'mid', upgrades: {}, profit: 0, dayCost: 0,
    results: [], nights: [], hintsUsed: 0, streak: 0, bestStreak: 0,
  };
  return openDay(base);
}

function openDay(s) {
  const event = s.day === 0 || s.mode !== 'story' ? 'calm' : shuffle(EVENTS.slice(1), `event${s.seed}`)[(s.day - 1) % (EVENTS.length - 1)].id;
  const queue = s.mode === 'daily' ? dailyDeck(s.date) : isShort(s) ? shortDeck(s.seed, s.day) : shuffle(LESSONS[lessonIndex(s)].situations.map((x) => x.id), `${s.seed}q${s.day}`);
  return { ...s, phase: 'morning', event, queue, qi: 0, step: 'answer', current: null, dayCost: 0, hints: s.upgrades.training ? 2 : 0 };
}

export const isShort = (s) => s.mode === 'story' && s.plan === 'short';
export const lessonIndex = (s) => (s.mode === 'practice' ? s.lesson : s.day);
export const lessonsOf = (s) => (s.mode === 'daily' ? [] : isShort(s) ? SHORT_DAYS[s.day].map((i) => LESSONS[i]) : [LESSONS[lessonIndex(s)]]);
export const eventOf = (s) => EVENTS.find((e) => e.id === s.event) ?? EVENTS[0];
export const situationOf = (s) => SITUATIONS[s.queue[s.qi]];
export const fill = (text, s) => text.replaceAll('{hotel}', s.hotel);

// ---------- morning ----------
export function roomRate(s, id = s.price) {
  const p = PRICES.find((x) => x.id === id);
  return Math.round((p.base * (1 + (s.stars - 2) * 0.12)) / 10) * 10;
}
export function demand(s, id = s.price) {
  const p = PRICES.find((x) => x.id === id);
  const share = 0.42 + s.rep / 200 + (s.stars - 2) * 0.06 + p.demand + (eventOf(s).demand ?? 0);
  return Math.round(s.rooms * Math.min(1, Math.max(0.15, share)));
}
export function unitCost(s, item) {
  const e = eventOf(s);
  if (item === 'linen') return Math.round(LINEN * (e.linen ?? 1) * (s.upgrades.laundry ? 0.5 : 1));
  return Math.round(FOOD * (e.food ?? 1));
}
export function buy(s, item, n) {
  if (s.phase !== 'morning' || !['linen', 'food'].includes(item)) return s;
  const cost = unitCost(s, item) * n;
  if (n <= 0 || s.budget - cost < CREDIT_LIMIT) return s;
  return { ...s, [item]: s[item] + n, budget: s.budget - cost, profit: s.profit - cost, dayCost: s.dayCost + cost };
}
export function setPrice(s, price) {
  return s.phase === 'morning' && PRICES.some((p) => p.id === price) ? { ...s, price } : s;
}
// One click morning: set the price, prepare everything and open.
export function quickOpen(s, price) {
  return openDoors(autoPlan(setPrice(s, price)));
}
export const assigned = (s) => Object.values(s.alloc).reduce((a, b) => a + b, 0);
export function assign(s, dept, delta) {
  const next = s.alloc[dept] + delta;
  if (s.phase !== 'morning' || next < 0 || assigned(s) + delta > s.staff) return s;
  return { ...s, alloc: { ...s.alloc, [dept]: next } };
}
export function hire(s) {
  if (s.phase !== 'morning' || s.staff >= MAX_STAFF || s.budget < HIRE_COST) return s;
  return { ...s, staff: s.staff + 1, budget: s.budget - HIRE_COST, profit: s.profit - HIRE_COST, dayCost: s.dayCost + HIRE_COST };
}
export function forecast(s) {
  // How many of today's situations can use each resource.
  const out = { front: 0, house: 0, kitchen: 0, maint: 0, linen: 0, food: 0 };
  for (const id of s.queue) {
    const best = ACTIONS[SITUATIONS[id].act][0];
    for (const k of Object.keys(best.cost)) if (k in out) out[k] += best.cost[k];
  }
  return out;
}
export function wanted(s) {
  const f = forecast(s);
  return { linen: demand(s) + f.linen, food: demand(s) + f.food };
}
// One click preparation for players who want to spend their time on the English.
export function autoPlan(s) {
  if (s.phase !== 'morning') return s;
  let n = s;
  const want = wanted(s);
  for (const k of ['linen', 'food']) while (n[k] < want[k] && n.budget >= unitCost(n, k)) n = buy(n, k, 1);
  const f = forecast(n);
  const alloc = { front: 0, house: 0, kitchen: 0, maint: 0 };
  for (let i = 0; i < n.staff; i++) {
    const d = Object.keys(alloc).sort((a, b) => f[b] - alloc[b] - (f[a] - alloc[a]))[0];
    alloc[d]++;
  }
  return { ...n, alloc };
}

// ---------- time ----------
export function progress(s) {
  const part = s.phase === 'morning' ? 0 : s.phase === 'service' ? 0.12 + (0.65 * s.qi) / s.queue.length : s.phase === 'rush' ? 0.8 : 0.92;
  return s.phase === 'end' ? 1 : (s.day + part) / s.totalDays;
}
export const TYPICAL_MINUTES = { short: 12, full: 40, daily: 7, practice: 6 };
// Uses the player's own pace once there is enough of it to measure.
export function secondsLeft(s, elapsed) {
  const p = progress(s);
  const typical = TYPICAL_MINUTES[s.mode === 'story' ? s.plan : s.mode] * 60;
  const total = p < 0.15 ? typical : elapsed / p;
  return Math.round(total * (1 - p));
}
export function clock(sec) {
  const n = Math.floor(sec);
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
}

export function openDoors(s) {
  if (s.phase !== 'morning') return s;
  const sold = Math.min(demand(s), s.linen);
  const missed = demand(s) - sold;
  const fed = Math.min(sold, s.food);
  const unfed = sold - fed;
  return {
    ...s, phase: 'service', sold, missed, unfed,
    linen: s.linen - sold, food: s.food - fed,
    rep: clampRep(s.rep - unfed * 0.8),
    ap: { ...s.alloc, maint: s.alloc.maint + (s.upgrades.workshop ? 1 : 0) },
    step: 'answer', qi: 0, dayStart: { rep: s.rep, results: s.results.length },
    tips: 0, mistakes: 0, spent: 0,
  };
}

// ---------- service ----------
const clampRep = (n) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
// Fewer guests in the short game, so each one counts for more.
const weight = (s) => (isShort(s) ? 1.6 : 1);
export const actionFx = (s, a) => Math.round(a.fx * weight(s) * 10) / 10;
export const langFx = (score) => Math.round((-4 + 5.3 * score) * 10) / 10;

export function normalise(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}
export function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}
export function gradeWord(text, accept) {
  const t = normalise(text);
  if (!t) return 0;
  if (accept.includes(t)) return 1;
  // Only words long enough to be recognisable earn marks for a near miss.
  return accept.some((a) => a.length >= 5 && distance(t, a) === 1) ? 0.6 : 0;
}

// response: choice -> option index | gap -> text | listen -> {values, transcript}
// match -> {word: definition} | order -> [item, ...]
export function grade(sit, response) {
  switch (sit.type) {
    case 'choice': {
      const opt = sit.options[response];
      return { score: opt.s, why: opt.why, th: opt.th };
    }
    case 'gap':
      return { score: gradeWord(response, sit.accept), why: sit.why, th: sit.th };
    case 'listen': {
      const marks = sit.fields.map((f, i) => (f.options ? Number(response.values[i] === f.answer) : gradeWord(response.values[i] ?? '', [f.answer])));
      const raw = marks.reduce((a, b) => a + b, 0) / marks.length;
      return { score: response.transcript ? raw * 0.7 : raw, marks, why: sit.why, th: sit.th };
    }
    case 'match': {
      const marks = sit.pairs.map(([w, d]) => Number(response[w] === d));
      return { score: marks.reduce((a, b) => a + b, 0) / marks.length, marks, why: sit.why, th: sit.th };
    }
    case 'order': {
      // Count correctly ordered pairs, so one misplaced step still earns marks.
      let ok = 0;
      let all = 0;
      for (let i = 0; i < sit.items.length; i++)
        for (let j = i + 1; j < sit.items.length; j++) {
          all++;
          if (response.indexOf(sit.items[i]) < response.indexOf(sit.items[j])) ok++;
        }
      const ratio = ok / all;
      return { score: ratio === 1 ? 1 : Math.max(0, ratio * 1.4 - 0.6), why: sit.why, th: sit.th };
    }
    default:
      throw new Error(`Unknown situation type ${sit.type}`);
  }
}
export function modelAnswer(sit, s) {
  if (sit.type === 'choice') return fill(sit.options.find((x) => x.s === 1).t, s);
  if (sit.type === 'gap') return `${sit.before} ${sit.accept[0]}${/^[,.:;]/.test(sit.after) ? '' : ' '}${sit.after}`;
  if (sit.type === 'listen') return sit.script;
  if (sit.type === 'match') return sit.pairs.map(([w, d]) => `${w}: ${d}`).join('. ');
  return sit.items.map((x) => fill(x, s)).join(' ');
}

// One guest a day wears gold: tips and satisfaction count double.
export const goldenIndex = (s) => Math.floor(rng(`${s.seed}gold${s.day}`)() * s.queue.length);
export const priceOf = (s) => PRICES.find((p) => p.id === s.price);

// speed: share of the guest's patience that is left, 0 to 1.
export function answer(s, response, speed = 0) {
  if (s.phase !== 'service' || s.step !== 'answer') return s;
  const sit = situationOf(s);
  const g = grade(sit, response);
  const score = Math.round(g.score * 100) / 100;
  const golden = goldenIndex(s) === s.qi;
  const base = Math.round(langFx(score) * weight(s) * 10) / 10;
  const fx = golden && base > 0 ? base * 2 : base;
  const great = score >= 0.95;
  const streak = great ? s.streak + 1 : score >= 0.7 ? s.streak : 0;
  const fast = great ? Math.round(Math.min(1, Math.max(0, speed)) * 40) : 0;
  const tip = great ? Math.round((TIP * Math.min(streak, 5) + fast) * priceOf(s).tips * (golden ? 2 : 1)) : 0;
  const mistake = score < 0.4 ? MISTAKE_COST * priceOf(s).risk : 0;
  const money = tip - mistake;
  return {
    ...s, step: 'action', rep: clampRep(s.rep + fx),
    budget: s.budget + money, profit: s.profit + money,
    tips: s.tips + tip, mistakes: s.mistakes + mistake,
    streak, bestStreak: Math.max(s.bestStreak, streak), lostStreak: streak === 0 ? s.streak : 0,
    current: { golden, fast, gift: great && streak % 3 === 0, id: sit.id, skill: sit.skill, score, fx, tip, mistake, why: g.why, th: g.th, marks: g.marks ?? null, response },
  };
}
export function canAfford(s, cost) {
  return Object.entries(cost).every(([k, n]) => {
    if (k === 'money') return s.budget >= n;
    if (k === 'linen' || k === 'food') return s[k] >= n;
    return s.ap[k] >= n;
  });
}
export function act(s, actionId) {
  if (s.phase !== 'service' || s.step !== 'action') return s;
  const a = ACTIONS[situationOf(s).act].find((x) => x.id === actionId);
  if (!a || !canAfford(s, a.cost)) return s;
  const next = { ...s, ap: { ...s.ap } };
  for (const [k, n] of Object.entries(a.cost)) {
    if (k === 'money') {
      next.budget -= n;
      next.profit -= n;
      next.spent += n;
    } else if (k === 'linen' || k === 'food') next[k] -= n;
    else next.ap[k] -= n;
  }
  next.rep = clampRep(s.rep + actionFx(s, a));
  next.results = [...s.results, { day: s.day, id: s.current.id, skill: s.current.skill, score: s.current.score, fx: s.current.fx, actFx: actionFx(s, a), action: a.id }];
  if (s.current.gift) return { ...next, step: 'gift', gifts: shuffle(GIFTS, `${s.seed}gift${s.day}${s.qi}`).slice(0, 3).map((g) => g.id), picked: null };
  return advance(next);
}
function advance(s) {
  const next = { ...s, current: null, gifts: null, picked: null };
  if (s.qi + 1 < s.queue.length) return { ...next, step: 'answer', qi: s.qi + 1 };
  return { ...next, phase: 'rush', step: 'answer' };
}
export function pickGift(s, i) {
  if (s.step !== 'gift' || s.picked !== null) return s;
  const g = GIFTS.find((x) => x.id === s.gifts[i]);
  return {
    ...s, picked: i, linen: s.linen + (g.linen ?? 0), food: s.food + (g.food ?? 0), rep: clampRep(s.rep + (g.rep ?? 0)),
    budget: s.budget + (g.money ?? 0), profit: s.profit + (g.money ?? 0), tips: s.tips + (g.money ?? 0),
  };
}
export const takeGift = (s) => (s.step === 'gift' && s.picked !== null ? advance(s) : s);

export function finishRush(s, { served = 0, money = 0, missed = 0, best = 0, skipped = false } = {}) {
  if (s.phase !== 'rush') return s;
  const earned = Math.round(Math.min(RUSH_CAP, Math.max(0, money)));
  const rep = Math.min(3, served * 0.25);
  return closeDay({
    ...s, budget: s.budget + earned, profit: s.profit + earned, rep: clampRep(s.rep + rep),
    tips: s.tips + earned, rush: { served, missed, earned, best, skipped },
  });
}
export function useHint(s) {
  if (s.phase !== 'service' || s.step !== 'answer' || s.hints < 1 || s.hinted === s.queue[s.qi]) return s;
  return { ...s, hints: s.hints - 1, hintsUsed: s.hintsUsed + 1, hinted: s.queue[s.qi] };
}

// ---------- night ----------
export const upgradeCount = (s) => Object.values(s.upgrades).reduce((a, b) => a + b, 0);
export function languageAverage(s) {
  return s.results.length ? s.results.reduce((a, r) => a + r.score, 0) / s.results.length : 0;
}
export const STAR_RULES = {
  3: { rep: 55, upgrades: 1, language: 0.5 },
  4: { rep: 68, upgrades: 2, language: 0.65 },
  5: { rep: 80, upgrades: 4, language: 0.75 },
};
const SHORT_STAR_RULES = {
  3: { rep: 53, upgrades: 1, language: 0.5 },
  4: { rep: 60, upgrades: 2, language: 0.65 },
  5: { rep: 68, upgrades: 3, language: 0.75 },
};
export function starCheck(s) {
  const rule = (isShort(s) ? SHORT_STAR_RULES : STAR_RULES)[s.stars + 1];
  if (!rule) return null;
  const items = [
    { label: 'Satisfaction', have: Math.floor(s.rep), need: rule.rep, ok: s.rep >= rule.rep },
    { label: 'Upgrades', have: upgradeCount(s), need: rule.upgrades, ok: upgradeCount(s) >= rule.upgrades },
    { label: 'English %', have: Math.floor(languageAverage(s) * 100), need: rule.language * 100, ok: languageAverage(s) >= rule.language },
  ];
  return { star: s.stars + 1, items, ok: items.every((i) => i.ok) };
}
function closeDay(s) {
  const rooms = s.sold * roomRate(s);
  const dining = s.upgrades.restaurant ? s.sold * DINING_BONUS : 0;
  const wages = s.staff * WAGE;
  const utilities = s.sold * UTILITY;
  const income = rooms + dining;
  let rep = s.rep + (s.upgrades.spa ? 1.5 : 0);
  const budget = s.budget + income - wages - utilities;
  if (budget < 0) rep -= 3;
  const net = income + s.tips - s.mistakes - s.spent - s.dayCost - wages - utilities;
  const night = {
    day: s.day, sold: s.sold, capacity: s.rooms, missed: s.missed, unfed: s.unfed, rate: roomRate(s),
    rooms, dining, tips: s.tips, wages, utilities, supplies: s.dayCost, rush: s.rush ?? null, actions: s.spent, mistakes: s.mistakes, net,
    repBefore: s.dayStart.rep, repAfter: clampRep(rep), overdraft: budget < 0,
  };
  return { ...s, phase: 'night', rep: clampRep(rep), budget, profit: s.profit + income - wages - utilities, nights: [...s.nights, night], starred: false };
}
export function upgrade(s, id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (s.phase !== 'night' || !u || (s.upgrades[id] ?? 0) >= u.max || s.budget < u.cost) return s;
  return {
    ...s, budget: s.budget - u.cost, rooms: s.rooms + (id === 'floor' ? 3 : 0),
    upgrades: { ...s.upgrades, [id]: (s.upgrades[id] ?? 0) + 1 },
  };
}
export function claimStar(s) {
  const c = starCheck(s);
  // One star a night, so the player always has a next goal.
  if (s.phase !== 'night' || s.mode !== 'story' || s.starred || !c?.ok) return s;
  return { ...s, stars: c.star, starred: true };
}
export function nextDay(s) {
  if (s.phase !== 'night') return s;
  if (s.day + 1 >= s.totalDays) return { ...s, phase: 'end' };
  return openDay({ ...s, day: s.day + 1 });
}

// ---------- results ----------
export function skillScores(s) {
  return Object.fromEntries(SKILLS.map((k) => {
    const r = s.results.filter((x) => x.skill === k);
    return [k, r.length ? r.reduce((a, x) => a + x.score, 0) / r.length : null];
  }));
}
export function finalScore(s) {
  const language = Math.round(languageAverage(s) * 600);
  // One day can only move satisfaction a little, so short games use a narrower scale.
  const share = isShort(s) ? Math.min(1, Math.max(0, (s.rep - 25) / 60)) : s.mode === 'story' ? s.rep / 100 : Math.min(1, Math.max(0, (s.rep - 40) / 20));
  const satisfaction = Math.round(share * 250);
  const target = isShort(s) ? 28000 : s.mode === 'story' ? 50000 : 1800;
  const profit = Math.round(Math.min(1, Math.max(0, s.profit / target)) * 150);
  return { language, satisfaction, profit, total: language + satisfaction + profit };
}
export function grade100(total) {
  if (total >= 900) return 'Outstanding manager';
  if (total >= 750) return 'Senior manager';
  if (total >= 600) return 'Duty manager';
  if (total >= 400) return 'Team leader';
  return 'Trainee manager';
}
