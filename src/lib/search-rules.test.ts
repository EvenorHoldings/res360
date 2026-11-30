import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeFilterCount, isNew, isPriceReduced, overBudget, passesFilters, sortListings, type FilterableListing } from './search-rules';

const base: FilterableListing = {
  id: 'a', monthly_rent: 4000, price_on_request: false, room_type: 'single', available_from: '2027-01-15',
  distance_to_campus_km: 1.2, distance_km: null, nsfas_verified: true, lgbtq_friendly: true, pet_friendly: false, accessible: false,
  amenities: ['Wi-Fi', 'Furnished'], lease_months: [10], lat: -33.9, lng: 18.4,
  created_at: '2026-11-01T00:00:00Z', published_at: null, price_reduced_at: null, previous_monthly_rent: null,
};
const l = (o: Partial<FilterableListing>) => ({ ...base, ...o });

test('missing data never passes an active filter', () => {
  assert.equal(passesFilters(l({ distance_to_campus_km: null }), { maxDistance: 5 }), false);
  assert.equal(passesFilters(l({ available_from: null }), { availableBy: '2027-02-01' }), false);
  assert.equal(passesFilters(l({ price_on_request: true }), { maxRent: 9000 }), false);
  assert.equal(passesFilters(l({ lease_months: null }), { leaseMonths: 10 }), false);
  assert.equal(passesFilters(l({ amenities: null }), { amenities: ['wifi'] }), false);
  assert.equal(passesFilters(l({ lat: null }), { bounds: { south: -34, west: 18, north: -33, east: 19 } }), false);
});
test('each active filter rejects a listing that fails it', () => {
  assert.equal(passesFilters(base, { maxRent: 3999 }), false);
  assert.equal(passesFilters(base, { minRent: 4001 }), false);
  assert.equal(passesFilters(base, { roomType: 'sharing' }), false);
  assert.equal(passesFilters(l({ nsfas_verified: false }), { nsfas: true }), false);
  assert.equal(passesFilters(base, { maxDistance: 1 }), false);
  assert.equal(passesFilters(base, { leaseMonths: 12 }), false);
  assert.equal(passesFilters(base, { availableBy: '2027-01-01' }), false);
  assert.equal(passesFilters(base, { pet: true }), false);
  assert.equal(passesFilters(base, { amenities: ['power'] }), false);
  assert.equal(passesFilters(base, { maxBudget: 3500 }), false);
  assert.equal(passesFilters(base, { maxRent: 4000, minRent: 4000, roomType: 'single', nsfas: true, maxDistance: 2, leaseMonths: 10, availableBy: '2027-01-15', lgbtq: true, amenities: ['wifi', 'furnished'] }), true);
});
test('filter count and badges', () => {
  assert.equal(activeFilterCount({ nsfas: true, amenities: ['wifi', 'power'] }), 3);
  assert.equal(isNew(base, Date.parse('2026-11-08T00:00:00Z')), true);
  assert.equal(isNew(base, Date.parse('2026-11-09T00:00:01Z')), false);
  assert.equal(isPriceReduced(l({ price_reduced_at: '2026-11-20', previous_monthly_rent: 4500 })), true);
  assert.equal(isPriceReduced(base), false);
  assert.equal(overBudget(base, 3500), 500);
  assert.equal(overBudget(base, 5000), 0);
  assert.equal(overBudget(l({ price_on_request: true }), 5000), null);
});
test('sorting puts unknown values last', () => {
  const rows = [l({ id: 'x', monthly_rent: 5000 }), l({ id: 'y', price_on_request: true }), l({ id: 'z', monthly_rent: 3000 })];
  assert.deepEqual(sortListings(rows, 'price_asc').map((r) => r.id), ['z', 'x', 'y']);
  const av = [l({ id: 'p', available_from: null }), l({ id: 'q', available_from: '2027-03-01' }), l({ id: 'r', available_from: '2027-01-01' })];
  assert.deepEqual(sortListings(av, 'available').map((r) => r.id), ['r', 'q', 'p']);
});
