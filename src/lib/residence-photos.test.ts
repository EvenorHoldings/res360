import { test } from 'node:test';
import assert from 'node:assert/strict';
import { photoSelectionError, storedPhotoPath } from './residence-photos';
test('only JPEG, PNG and WebP residence photos are accepted', () => {
  for (const type of ['image/jpeg','image/png','image/webp']) assert.equal(photoSelectionError([{ type, size: 100 }], 0), null);
  for (const type of ['image/svg+xml','application/pdf','application/octet-stream']) assert.ok(photoSelectionError([{ type, size: 100 }], 0));
});
test('residences have a maximum of 20 photos', () => {
  assert.equal(photoSelectionError([{type:'image/jpeg',size:100}],19),null);
  assert.ok(photoSelectionError([{type:'image/jpeg',size:100}],20));
});
test('original photos must be nonempty and no larger than 10 MB', () => {
  assert.ok(photoSelectionError([{type:'image/jpeg',size:0}],0));
  assert.equal(photoSelectionError([{type:'image/jpeg',size:10*1024*1024}],0),null);
  assert.ok(photoSelectionError([{type:'image/jpeg',size:10*1024*1024+1}],0));
});
test('only private residence-photo paths are resolved', () => {
  const path = '11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/33333333-3333-3333-3333-333333333333.webp';
  assert.equal(storedPhotoPath(`residence-photos/${path}`),path);
  assert.equal(storedPhotoPath(`evidence/${path}`),null);
  assert.equal(storedPhotoPath('residence-photos/../../secret.webp'),null);
});