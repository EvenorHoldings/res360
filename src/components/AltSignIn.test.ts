import { test } from 'node:test';
import assert from 'node:assert/strict';
import { friendlyOAuthError } from './AltSignIn';

test('Microsoft admin approval message falls back to student verification', () => {
  assert.match(friendlyOAuthError('AADSTS65001: admin consent required'), /verify your student status/);
});

test('keeps other errors unchanged', () => {
  assert.equal(friendlyOAuthError('Network down'), 'Network down');
});
