import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL_PAGE, isPageFailure } from '../src/native/webview-errors.ts';

test('stream and image errors never replace a working local document', () => {
  for (const url of ['https://example.com/live/segment.ts', 'http://example.com/logo.png']) {
    assert.equal(isPageFailure({ url, code: -2 }, true), false);
  }
  assert.equal(isPageFailure({ url: LOCAL_PAGE, isMainFrame: false }, true), false);
  assert.equal(isPageFailure({ code: -2 }, true), false);
});

test('local-document and explicit main-frame failures retain the retry path', () => {
  assert.equal(isPageFailure({ url: LOCAL_PAGE }, true), true);
  assert.equal(isPageFailure({ url: LOCAL_PAGE + '?retry=1' }, false), true);
  assert.equal(isPageFailure({ isMainFrame: true, statusCode: 500 }, true), true);
  assert.equal(isPageFailure({ code: -2 }, false), true);
});

test('unrelated remote errors during startup do not masquerade as document failure', () => {
  assert.equal(isPageFailure({ url: 'https://example.com/logo.png' }, false), false);
  assert.equal(isPageFailure({ isMainFrame: false }, false), false);
});
