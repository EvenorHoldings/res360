import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campusTravelLabel, walkingMinutes } from './listing-facts';
import { AMENITY_FILTERS, matchedAmenityKeys, matchesAmenities } from './step3';
import { POPULAR_CAMPUS_CHIPS } from '../data/popular-campus-chips';
import { INSTITUTION_CATALOG, matchingInstitutions } from '../data/institution-catalog';

const base = {
  is_demo: false, price_on_request: false, nsfas_accredited: false, nsfas_verified: false,
  source: 'host_submitted', source_url: null as string | null, last_confirmed_at: null as string | null,
  published_at: null as string | null, created_at: '2026-11-01T00:00:00Z',
  distance_to_campus_km: null as number | null, distance_km: null as number | null, amenities: [] as string[],
};
const facts = (over: Partial<typeof base>) => ({ ...base, ...over });

test('walking minutes come from the campus distance', () => {
  assert.equal(walkingMinutes(facts({ distance_to_campus_km: 0.8 })), 10);
  assert.equal(walkingMinutes(facts({ distance_km: 1.2 })), 15);
  assert.equal(walkingMinutes(facts({})), null);
});

test('a short distance is worded as a walk', () => {
  assert.equal(campusTravelLabel(facts({ distance_to_campus_km: 0.8 })), '≈ 10 min walk to campus');
});

test('a far residence with a shuttle says shuttle, not walk', () => {
  assert.equal(
    campusTravelLabel(facts({ distance_to_campus_km: 6, amenities: ['Campus shuttle service'] })),
    'Shuttle to campus · 6 km from campus',
  );
});

test('a far residence without a shuttle says plain kilometres', () => {
  assert.equal(campusTravelLabel(facts({ distance_to_campus_km: 6 })), '6 km from campus');
});

test('meals and shuttle are recognised from host amenity text', () => {
  assert.equal(matchesAmenities(['Meals included, fibre Wi-Fi'], ['meals']), true);
  assert.equal(matchesAmenities(['Fibre Wi-Fi'], ['meals']), false);
  assert.equal(matchesAmenities(['Shuttle to campus'], ['shuttle']), true);
});

test('card badges list only the amenities the host actually declared', () => {
  assert.deepEqual(matchedAmenityKeys(['Inverter backup power', 'Meals included']), ['power', 'meals']);
  assert.deepEqual(matchedAmenityKeys([]), []);
});

test('every popular chip resolves to a real catalog institution', () => {
  for (const chip of POPULAR_CAMPUS_CHIPS) {
    const found = matchingInstitutions(chip.institution).find((i) => i.name === chip.institution);
    assert.ok(found, `${chip.label} -> ${chip.institution} is missing from the catalog`);
    assert.ok(found!.province && found!.city, `${chip.institution} has no province or city`);
  }
});

test('the campuses strip uses catalog universities only', () => {
  const universities = new Set(INSTITUTION_CATALOG.filter((i) => i.type === 'Public University').map((i) => i.name));
  assert.ok(universities.has('University of Cape Town'));
  assert.ok(!universities.has('False Bay TVET College'));
});

test('new amenity keys are available to filters', () => {
  assert.deepEqual(new Set(AMENITY_FILTERS.map((a) => a.key)), new Set(['power', 'wifi', 'security', 'furnished', 'utilities', 'meals', 'shuttle']));
});
