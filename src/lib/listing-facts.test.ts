import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nsfasLabel } from './listing-facts';
const base = { nsfas_accredited: false, nsfas_verified: false, source_url: null, last_confirmed_at: null } as never as Parameters<typeof nsfasLabel>[0];
test('host-declared NSFAS is never called accredited', () => assert.equal(nsfasLabel({ ...base, nsfas_accredited: true }), 'Host-declared'));
test('verified without source and date stays host-declared', () => assert.equal(nsfasLabel({ ...base, nsfas_verified: true }), 'Host-declared'));
test('verified with source and date shows accredited', () => assert.equal(nsfasLabel({ ...base, nsfas_verified: true, source_url: 'https://nsfas.org.za', last_confirmed_at: '2026-11-01' }), 'NSFAS-accredited'));
test('no claim shows nothing', () => assert.equal(nsfasLabel(base), null));
