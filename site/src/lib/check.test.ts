import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseScore } from './check.ts';

const base = { overall: 40, perEngine: { 'GPT-5.4 Nano': 30 }, breakdown: [] };

test('parseScore keeps the named counts the engine sends', () => {
  assert.deepEqual(parseScore({ ...base, named: { others: 33, top: [10, 6, 5, 5, 4], you: 1 } })?.named, { others: 33, top: [10, 6, 5, 5, 4], you: 1 });
});

test('parseScore drops bad named values and never shows more top rows than other brands', () => {
  assert.deepEqual(parseScore({ ...base, named: { others: 2, top: [3, -1, 'x', 9, 2.5, 1], you: 0 } })?.named, { others: 2, top: [9, 3], you: 0 });
  assert.equal(parseScore({ ...base, named: { others: -1, top: [], you: 0 } })?.named, undefined);
  assert.equal(parseScore({ ...base, named: { others: 3, top: [3], you: '1' } })?.named, undefined);
  assert.equal(parseScore(base)?.named, undefined);
});
