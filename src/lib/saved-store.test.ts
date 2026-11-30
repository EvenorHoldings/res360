import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanIds, savesToSync, toggleCompare } from './saved-store';

const a = '00000000-0000-0000-0000-00000000000a', b = '00000000-0000-0000-0000-00000000000b',
  c = '00000000-0000-0000-0000-00000000000c', d = '00000000-0000-0000-0000-00000000000d';

test('compare allows up to three residences', () => assert.deepEqual(toggleCompare([a, b], c).list, [a, b, c]));
test('compare refuses a fourth and keeps the list', () => {
  const r = toggleCompare([a, b, c], d);
  assert.deepEqual(r.list, [a, b, c]);
  assert.match(r.error ?? '', /up to 3/);
});
test('compare removes when toggled again', () => assert.deepEqual(toggleCompare([a, b], a).list, [b]));
test('guest saves sync only what the account lacks', () => assert.deepEqual(savesToSync([a, b], [b]), [a]));
test('stored ids drop junk and duplicates', () => assert.deepEqual(cleanIds([a, a, 'x', 5]), [a]));
