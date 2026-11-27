import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesAmenities, normaliseSaNumber, whatsappContactUrl, whatsappShareUrl, searchMissPayload } from './step3';
test('amenity filter requires every chosen amenity', () => {
  assert.equal(matchesAmenities(['Fibre Wi-Fi', 'Inverter'], ['wifi', 'power']), true);
  assert.equal(matchesAmenities(['Fibre Wi-Fi'], ['wifi', 'power']), false);
});
test('unfurnished does not match furnished', () => assert.equal(matchesAmenities(['Unfurnished'], ['furnished']), false));
test('no amenity filter keeps every listing', () => assert.equal(matchesAmenities([], []), true));
test('SA numbers normalise to 27 format', () => {
  assert.equal(normaliseSaNumber('082 123 4567'), '27821234567');
  assert.equal(normaliseSaNumber('+27 82 123 4567'), '27821234567');
  assert.equal(normaliseSaNumber('12345'), null);
});
test('no WhatsApp contact link without an opted-in number', () => assert.equal(whatsappContactUrl(null, 'Room', 'https://x'), null));
test('share link never contains a recipient number', () => assert.match(whatsappShareUrl('Room', 'https://www.res360.org/listing/1'), /^https:\/\/wa\.me\/\?text=/));
test('no-result record drops typed search text', () => {
  const p = searchMissPayload({ query: 'my name 0821234567', province: 'Gauteng', pet: true, lgbtq: false }, ['wifi']);
  assert.deepEqual(p, { province: 'Gauteng', pet: true, amenities: ['wifi'] });
});
