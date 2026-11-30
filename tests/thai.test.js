import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, SITUATIONS } from '../src/data/lessons.js';
import { ACTIONS, DEPTS, EVENTS, GIFTS, PRICES, UPGRADES } from '../src/data/actions.js';
import { TH } from '../src/data/thai.js';

test('every player facing sentence has a Thai translation', () => {
  const need = new Set();
  for (const l of LESSONS) need.add(l.goal).add(l.phrase);
  for (const s of Object.values(SITUATIONS)) {
    for (const x of s.options ?? []) need.add(x.t);
    for (const x of s.items ?? []) need.add(x);
    for (const x of s.pairs ?? []) need.add(x[1]);
    for (const x of s.fields ?? []) need.add(x.label);
    for (const k of ['line', 'before', 'after', 'script', 'prompt']) if (s[k]) need.add(s[k]);
  }
  for (const list of Object.values(ACTIONS)) for (const a of list) need.add(a.label);
  for (const u of UPGRADES) need.add(u.label).add(u.detail);
  for (const e of EVENTS) need.add(e.title).add(e.text);
  for (const x of [...DEPTS, ...PRICES, ...GIFTS]) need.add(x.label);
  for (const x of PRICES) need.add(x.plan).add(x.note);
  assert.deepEqual([...need].filter((x) => !TH[x]), []);
});
