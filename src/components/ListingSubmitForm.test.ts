import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listingSchema } from './ListingSubmitForm';
const base = { title: 'Sunny room near campus', location: '12 Main Rd', province: 'Western Cape', monthly_rent: '4500', description: 'A quiet furnished room close to transport.' };
test('listing requires the authority-to-advertise declaration', () => { assert.equal(listingSchema.safeParse({ ...base, consent: 'on' }).success, false); });
test('listing requires terms and privacy consent', () => { assert.equal(listingSchema.safeParse({ ...base, declaration: 'on' }).success, false); });
test('listing passes with declaration and consent', () => { assert.equal(listingSchema.safeParse({ ...base, declaration: 'on', consent: 'on', deposit_zar: '', room_type: 'single' }).success, true); });
test('room type is required', () => { assert.equal(listingSchema.safeParse({ ...base, declaration: 'on', consent: 'on', deposit_zar: '' }).success, false); });
test('price must be above zero', () => { assert.equal(listingSchema.safeParse({ ...base, declaration: 'on', consent: 'on', deposit_zar: '', room_type: 'single', monthly_rent: '0' }).success, false); });
