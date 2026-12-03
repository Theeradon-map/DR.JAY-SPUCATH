import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/game/engine.js';
import { LESSONS, SITUATIONS, SKILLS } from '../src/data/lessons.js';
import { ACTIONS, UPGRADES } from '../src/data/actions.js';

const perfect = (sit) => {
  if (sit.type === 'choice') return sit.options.findIndex((x) => x.s === 1);
  if (sit.type === 'gap') return sit.accept[0];
  if (sit.type === 'listen') return { values: sit.fields.map((f) => f.answer), transcript: false };
  if (sit.type === 'match') return Object.fromEntries(sit.pairs);
  return sit.items;
};
const worst = (sit) => {
  if (sit.type === 'choice') return sit.options.findIndex((x) => x.s === Math.min(...sit.options.map((y) => y.s)));
  if (sit.type === 'gap') return '';
  if (sit.type === 'listen') return { values: [], transcript: false };
  if (sit.type === 'match') return {};
  return [...sit.items].reverse();
};

export function play(seed, skill, careful = true, plan = 'full') {
  const r = E.rng(`p${seed}${skill}`);
  let s = E.newGame({ hotel: 'Test Hotel', player: 'T', seed, plan });
  let guard = 0;
  while (s.phase !== 'end' && guard++ < 500) {
    if (s.phase === 'morning') {
      const f = E.forecast(s);
      if (careful) {
        const need = { linen: E.demand(s) + 2, food: E.demand(s) + f.food };
        for (const k of ['linen', 'food']) if (s[k] < need[k]) s = E.buy(s, k, need[k] - s[k]);
        for (const d of Object.keys(s.alloc)) while (s.alloc[d] > 0) s = E.assign(s, d, -1);
        while (E.assigned(s) < s.staff) {
          const d = Object.keys(s.alloc).sort((a, b) => f[b] - s.alloc[b] - (f[a] - s.alloc[a]))[0];
          s = E.assign(s, d, 1);
        }
      }
      s = E.openDoors(s);
    } else if (s.phase === 'service') {
      const sit = E.situationOf(s);
      s = E.answer(s, r() < skill ? perfect(sit) : worst(sit));
      s = E.act(s, ACTIONS[sit.act].find((a) => E.canAfford(s, a.cost)).id);
      if (s.step === 'gift') s = E.takeGift(E.pickGift(s, 0));
    } else if (s.phase === 'rush') {
      s = E.finishRush(s, { served: Math.round(8 * skill), money: 400 * skill });
    } else if (s.phase === 'night') {
      if (careful && s.day < s.totalDays - 1)
        for (const id of ['restaurant', 'floor', 'laundry', 'spa', 'floor', 'workshop'])
          if (!s.upgrades[id] || id === 'floor') if (s.budget - 1500 >= UPGRADES.find((u) => u.id === id).cost) s = E.upgrade(s, id);
      s = E.claimStar(s);
      s = E.nextDay(s);
    }
  }
  return s;
}

test('content is complete and consistent', () => {
  assert.equal(LESSONS.length, 7);
  const ids = LESSONS.flatMap((l) => l.situations.map((s) => s.id));
  assert.equal(new Set(ids).size, 35);
  for (const s of Object.values(SITUATIONS)) {
    assert.ok(SKILLS.includes(s.skill), s.id);
    assert.ok(ACTIONS[s.act], s.id);
    assert.equal(E.grade(s, perfect(s)).score, 1, s.id);
    assert.ok(E.grade(s, worst(s)).score < 0.4, s.id);
    if (s.type === 'choice') assert.equal(s.options.filter((x) => x.s === 1).length, 1, s.id);
    if (s.type === 'listen') for (const f of s.fields) if (f.options) assert.ok(f.options.includes(f.answer), s.id);
    if (s.type === 'gap') {
      const letters = s.hint.replace(/ /g, '');
      assert.equal(letters.length, s.accept[0].length, `${s.id} hint length`);
      assert.ok([...letters].every((c, i) => c === '_' || c === s.accept[0][i]), `${s.id} hint letters`);
    }
  }
});

test('every action group has a free option', () => {
  for (const [k, list] of Object.entries(ACTIONS)) assert.ok(list.some((a) => !Object.keys(a.cost).length), k);
});

test('spelling slips earn partial marks, wrong words do not', () => {
  assert.equal(E.gradeWord(' Passport. ', ['passport']), 1);
  assert.equal(E.gradeWord('pasport', ['passport']), 0.6);
  assert.equal(E.gradeWord('of', ['for']), 0);
  assert.equal(E.gradeWord('visa', ['passport']), 0);
});

test('reading the transcript caps a listening score', () => {
  const s = SITUATIONS.b2;
  assert.ok(Math.abs(E.grade(s, { ...perfect(s), transcript: true }).score - 0.7) < 1e-9);
});

test('actions cannot be taken without resources', () => {
  let s = E.newGame({ hotel: 'H', player: 'P', seed: 1 });
  s = { ...E.openDoors(s), ap: { front: 0, house: 0, kitchen: 0, maint: 0 }, linen: 0, food: 0, budget: 0 };
  s = E.answer(s, perfect(E.situationOf(s)));
  const before = { ...s, budget: 0 };
  assert.equal(E.act(before, ACTIONS[E.situationOf(s).act][0].id), before);
});

test('supplies limit room sales', () => {
  const s = E.openDoors({ ...E.newGame({ hotel: 'H', player: 'P', seed: 1 }), linen: 1 });
  assert.equal(s.sold, 1);
  assert.ok(s.missed > 0);
});

test('daily deck is fixed for a date and changes between dates', () => {
  assert.deepEqual(E.dailyDeck('2026-11-30'), E.dailyDeck('2026-11-30'));
  const decks = new Set(Array.from({ length: 20 }, (_, i) => E.dailyDeck(`2026-12-${i + 1}`).join()));
  assert.ok(decks.size > 15);
});

test('profit ledger matches the budget', () => {
  for (const skill of [0, 0.5, 1]) {
    const s = play(7, skill);
    const spentOnUpgrades = Object.entries(s.upgrades).reduce((a, [k, n]) => a + n * UPGRADES.find((u) => u.id === k).cost, 0);
    assert.equal(s.budget, 6000 + s.profit - spentOnUpgrades);
    assert.equal(s.profit, s.nights.reduce((a, n) => a + n.net, 0));
  }
});

test('balance: English decides the result', () => {
  const avg = (skill, careful) => {
    const runs = Array.from({ length: 40 }, (_, i) => play(i, skill, careful));
    const m = (f) => Math.round(runs.reduce((a, s) => a + f(s), 0) / runs.length);
    return { total: m((s) => E.finalScore(s).total), stars: m((s) => s.stars * 10) / 10, rep: m((s) => s.rep), profit: m((s) => s.profit), budget: m((s) => s.budget) };
  };
  const table = { perfect: avg(1, true), good: avg(0.8, true), half: avg(0.5, true), poor: avg(0.1, true), careless: avg(1, false) };
  console.table(table);
  assert.equal(table.perfect.stars, 5);
  assert.ok(table.perfect.total > table.good.total && table.good.total > table.half.total && table.half.total > table.poor.total);
  assert.ok(table.good.stars >= 3 && table.poor.stars <= 2.5);
  assert.ok(table.careless.total < table.perfect.total - 50);
});

test('short game: 12 guests, all seven lessons, balanced', () => {
  for (let seed = 0; seed < 60; seed++) {
    const ids = [0, 1, 2, 3].flatMap((d) => E.shortDeck(seed, d));
    assert.equal(new Set(ids).size, 12);
    assert.equal(new Set(ids.map((id) => SITUATIONS[id].lesson)).size, 7);
    assert.equal(ids.filter((id) => SITUATIONS[id].type === 'listen').length, 4);
  }
  const avg = (skill, careful = true) => {
    const runs = Array.from({ length: 60 }, (_, i) => play(i, skill, careful, 'short'));
    const m = (f) => Math.round((runs.reduce((a, s) => a + f(s), 0) / runs.length) * 10) / 10;
    return { total: m((s) => E.finalScore(s).total), stars: m((s) => s.stars), rep: m((s) => s.rep), profit: m((s) => s.profit), budget: m((s) => s.budget) };
  };
  const t = { perfect: avg(1), good: avg(0.8), half: avg(0.5), poor: avg(0.1) };
  console.table(t);
  assert.ok(t.perfect.stars >= 4.5);
  assert.ok(t.perfect.total > t.good.total && t.good.total > t.half.total && t.half.total > t.poor.total);
});

test('auto plan is affordable and places every person', () => {
  for (const plan of ['short', 'full']) {
    const s = E.autoPlan(E.newGame({ hotel: 'H', player: '', seed: 3, plan }));
    assert.equal(E.assigned(s), s.staff);
    assert.ok(s.budget >= 0 && s.linen >= E.wanted(s).linen && s.food >= E.wanted(s).food);
  }
});

test('time left shrinks to nothing as the game ends', () => {
  const s = E.newGame({ hotel: 'H', player: '', seed: 1, plan: 'short' });
  assert.equal(E.secondsLeft(s, 0), 12 * 60);
  assert.equal(E.secondsLeft({ ...s, phase: 'end' }, 600), 0);
  assert.equal(E.clock(605), '10:05');
});

test('streaks, golden guests and gifts', () => {
  let s = E.quickOpen(E.newGame({ hotel: 'H', player: '', seed: 5, plan: 'short' }), 'mid');
  const tips = [];
  for (let i = 0; i < 3; i++) {
    s = E.answer(s, perfect(E.situationOf(s)), 0);
    tips.push(s.current.tip / (s.current.golden ? 2 : 1));
    s = E.act(s, ACTIONS[E.situationOf(s).act].at(-1).id);
  }
  assert.deepEqual(tips, [40, 80, 120]);
  assert.equal(s.step, 'gift');
  assert.equal(E.takeGift(s), s);
  const picked = E.pickGift(s, 1);
  assert.equal(E.pickGift(picked, 2), picked);
  assert.equal(E.takeGift(picked).phase, 'rush');
});

test('a wrong answer breaks the streak and luxury doubles the cost', () => {
  const s = E.quickOpen(E.newGame({ hotel: 'H', player: '', seed: 5, plan: 'short' }), 'high');
  const a = E.answer({ ...s, streak: 4 }, worst(E.situationOf(s)), 1);
  assert.equal(a.streak, 0);
  assert.equal(a.lostStreak, 4);
  assert.equal(a.current.mistake, 300);
});

test('rush earnings are capped', () => {
  const s = { ...E.openDoors(E.newGame({ hotel: 'H', player: '', seed: 1 })), phase: 'rush' };
  assert.equal(E.finishRush(s, { served: 99, money: 9999 }).nights[0].rush.earned, 800);
});

test('every rush request matches a real item', async () => {
  const { ITEMS, REQUESTS } = await import('../src/data/rush.js');
  for (const [item, en, th] of REQUESTS) assert.ok(ITEMS.some((x) => x.id === item) && en && th);
  for (const i of ITEMS) assert.equal(REQUESTS.filter((q) => q[0] === i.id).length, 3);
});

test('personal statistics keep bests, lessons and recent games', async () => {
  const S = await import('../src/game/stats.js');
  let st = S.emptyStats();
  const good = play(1, 1, true, 'short');
  const weak = play(2, 0.3, true, 'short');
  let out = S.addGame(st, weak, new Date('2026-12-01T10:00:00Z'));
  assert.deepEqual(out.news, []);
  st = out.stats;
  out = S.addGame(st, good, new Date('2026-12-02T10:00:00Z'));
  assert.ok(out.news.includes('short'));
  st = out.stats;
  assert.equal(st.games, 2);
  assert.equal(st.bests.short, E.finalScore(good).total);
  assert.equal(st.recent[0].at, '2026-12-02T10:00:00.000Z');
  assert.equal(Object.keys(st.lessons).length, 7);
  out = S.addGame(st, weak);
  assert.equal(out.stats.bests.short, E.finalScore(good).total);
  assert.ok(!out.news.includes('short'));
  for (let i = 0; i < 30; i++) st = S.addGame(st, weak).stats;
  assert.equal(st.recent.length, S.KEEP);
  assert.deepEqual(S.fromOldBest({ short: 700, story: 810 }).bests, { short: 700, full: 810 });
});

test('rush hour keeps its best combo', () => {
  const s = { ...E.openDoors(E.newGame({ hotel: 'H', player: '', seed: 1 })), phase: 'rush' };
  assert.equal(E.finishRush(s, { served: 9, money: 300, best: 7 }).nights[0].rush.best, 7);
});
