import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { catalogFrom, playbackDecision, createDeviceId, PreviewBudget, mediaUrl } from '../src/web/core.mjs';

test('sorts channels numerically, removes duplicate IDs and treats backend text as data', () => {
  const catalog = catalogFrom([{ id: 'b', title: '10-Ten' }, { id: 'a', title: '2-Two', paid: 'true' }, { id: 'a', title: 'Duplicate' }, null]);
  assert.deepEqual(catalog.map(item => item.id), ['a', 'b']);
  assert.equal(catalog[0].paid, false);
  assert.throws(() => catalogFrom({}));
});
test('rejects non-HTTP stream URLs and embedded credentials', () => {
  for (const url of ['javascript:alert(1)', 'file:///etc/passwd', 'rtsp://example.com/video', 'https://user:pass@example.com/', '', null]) assert.equal(mediaUrl(url), null);
  assert.equal(mediaUrl('http://example.com/live.m3u8'), 'http://example.com/live.m3u8');
});
test('requires matching fresh playback authorization and never falls back to catalog stream', () => {
  const item = { id: 'a', paid: true, streamURL: 'https://example.com/stale.m3u8' };
  assert.throws(() => playbackDecision(item, { channelUid: 'b', allowed: true, streamURL: 'https://example.com/live.m3u8' }));
  assert.throws(() => playbackDecision(item, { channelUid: 'a', allowed: 'true' }));
  assert.equal(playbackDecision(item, { channelUid: 'a', allowed: false, streamURL: null }), null);
  assert.equal(playbackDecision(item, { channelUid: 'a', allowed: true, streamURL: null }), null);
});
test('preview requires an explicit recognized denial, paid channel and response URL', () => {
  const response = { channelUid: 'a', allowed: false, lockReason: 'NO_SUBSCRIPTION', streamURL: 'https://example.com/live.m3u8' };
  assert.equal(playbackDecision({ id: 'a', paid: true }, response).preview, true);
  assert.equal(playbackDecision({ id: 'a', paid: false }, response), null);
  assert.equal(playbackDecision({ id: 'a', paid: true }, { ...response, lockReason: 'CHANNEL_UNAVAILABLE' }), null);
  assert.equal(playbackDecision({ id: 'a', paid: true }, { ...response, lockReason: 'UNKNOWN' }), null);
});
test('preview expires after 20 seconds and cannot restart its clock on resume', () => {
  let time = 1000;
  const budget = new PreviewBudget(() => time);
  budget.reset(true);
  time += 40000;
  assert.equal(budget.expired(), false);
  budget.start();
  time += 19999;
  assert.equal(budget.expired(), false);
  budget.start();
  time += 1;
  assert.equal(budget.expired(), true);
  assert.equal(budget.remaining(), 0);
  budget.reset(false);
  assert.equal(budget.expired(), false);
});
test('device IDs meet the existing backend format and use fresh random values', () => {
  const ids = Array.from({ length: 100 }, () => createDeviceId(webcrypto));
  assert.equal(new Set(ids).size, 100);
  for (const id of ids) assert.match(id, /^[A-Z0-9]{12}$/);
});
