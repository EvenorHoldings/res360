import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LISTING_STATUSES, completedListingChecks } from './listing-review';
const empty = { identity_checked_at: null, authority_reviewed_at: null, details_reviewed_at: null, availability_confirmed_at: null };
test('the approval workflow has exactly the requested eight states', () => {
  assert.deepEqual(LISTING_STATUSES.map(s => s.value), ['draft','submitted','pending_review','information_required','approved','rejected','suspended','expired']);
});
test('no recorded checks means no verification claims', () => assert.deepEqual(completedListingChecks(empty), []));
for (const field of ['identity_checked_at','authority_reviewed_at','details_reviewed_at','availability_confirmed_at'] as const) {
  test(`only the recorded ${field} check is exposed with its actual date`, () => {
    const result = completedListingChecks({ ...empty, [field]: '2026-11-21T07:15:00Z' });
    assert.equal(result.length, 1);
    assert.equal(result[0]?.field, field);
    assert.equal(result[0]?.completedAt, '2026-11-21T07:15:00Z');
  });
}
test('invalid check dates do not produce verification claims', () => assert.deepEqual(completedListingChecks({ ...empty, identity_checked_at: 'invalid' }), []));