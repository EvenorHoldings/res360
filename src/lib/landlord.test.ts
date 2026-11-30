import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enquirySchema, listingCompleteness, responseBadge, verifiedReady } from './landlord';

const full = { photos: 5, monthly_rent: 4000, room_type: 'single', available_from: '2027-01-10', amenities: ['wifi'], beds: 2, institution: 'UCT', description: 'A quiet room near campus with desk.' };

test('complete listing needs at least 5 photos', () => {
  assert.equal(listingCompleteness(full, '2026-12-01').complete, true);
  assert.equal(listingCompleteness({ ...full, photos: 4 }, '2026-12-01').complete, false);
});
test('a past availability date is not accurate', () => assert.equal(listingCompleteness({ ...full, available_from: '2026-01-01' }, '2026-12-01').complete, false));
test('video link is optional', () => assert.equal(listingCompleteness({ ...full, video_url: null }, '2026-12-01').complete, true));
test('verified-ready requires completeness and passed review', () => {
  assert.equal(verifiedReady(true, 'approved'), true);
  assert.equal(verifiedReady(true, 'submitted'), false);
  assert.equal(verifiedReady(false, 'approved'), false);
});
test('no response badge without real data', () => assert.equal(responseBadge(null), null));
test('response badge rounds up hours', () => assert.equal(responseBadge(5.2), 'Usually replies within 6 hours'));
test('viewing request needs a type and a date', () => {
  assert.equal(enquirySchema.safeParse({ kind: 'viewing', message: '', preset_questions: [], viewing_type: null, preferred_dates: [] }).success, false);
  assert.equal(enquirySchema.safeParse({ kind: 'viewing', message: '', preset_questions: [], viewing_type: 'video', preferred_dates: ['2027-01-05'] }).success, true);
});
test('question can be just a preset', () => assert.equal(enquirySchema.safeParse({ kind: 'question', message: '', preset_questions: ['wifi_uncapped'], viewing_type: null, preferred_dates: [] }).success, true));
