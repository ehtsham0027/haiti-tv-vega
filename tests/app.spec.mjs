import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function setup(page, options = {}) {
  await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:4176/') ? route.continue() : route.abort());
  if (options.production) await page.route('**/app.js', async route => route.fulfill({ contentType: 'text/javascript', body: await readFile('dist/haiti/app.js') }));
  await page.addInitScript(options => {
    window.__loadedStreams = [];
    window.__requests = [];
    window.__held = [];
    let paused = true;
    Object.defineProperty(HTMLMediaElement.prototype, 'paused', { get: () => paused });
    HTMLMediaElement.prototype.play = function () { paused = false; this.dispatchEvent(new Event('playing')); return Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function () { paused = true; this.dispatchEvent(new Event('pause')); };
    HTMLMediaElement.prototype.load = function () {};
    window.ReactNativeWebView = { postMessage(raw) {
      const message = JSON.parse(raw);
      window.__requests.push(message);
      if (message.type !== 'request') return;
      const catalog = [
        { id: 'free', title: '1-Free', paid: false, allowed: true },
        { id: 'paid', title: '2-Premium', paid: true, allowed: false, streamURL: 'https://example.com/stale.m3u8' },
        { id: 'other', title: '3-Other', paid: false, allowed: true },
      ];
      const response = { type: 'response', id: message.id, payload: message.method === 'catalog' ? catalog : {
        channelUid: message.channelId,
        allowed: message.channelId !== 'paid',
        lockReason: message.channelId === 'paid' ? 'NO_SUBSCRIPTION' : null,
        streamURL: message.channelId === 'paid' && options.deny ? null : `https://example.com/${message.channelId}.m3u8`,
      } };
      if (message.method === 'authorize' && options.hold) window.__held.push(response);
      else setTimeout(() => window.HaitiTV.receive(response), 0);
    } };
  }, options);
  await page.goto('/');
  await expect(page.locator('.channel')).toHaveCount(3);
}

test('D-pad, device information, Back and persistent device ID', async ({ page }) => {
  await setup(page);
  const firstId = await page.locator('#deviceId').textContent();
  await expect(page.locator('.channel').first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.channel').nth(1)).toBeFocused();
  await page.locator('#settings').click();
  await expect(page.locator('#dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#dialog')).toBeHidden();
  await expect(page.locator('#settings')).toBeFocused();
  await page.reload();
  await expect(page.locator('#deviceId')).toHaveText(firstId);
});

test('authorized playback, fullscreen and media pause work without fetching any stream', async ({ page }) => {
  await page.clock.install();
  await setup(page);
  await page.locator('.channel').first().click();
  await expect.poll(() => page.evaluate(() => window.__loadedStreams)).toEqual(['https://example.com/free.m3u8']);
  await expect(page.locator('#play')).toHaveText('Pause');
  await page.locator('#fullscreen').click();
  await expect(page.locator('body')).toHaveClass('fullscreen');
  await page.clock.fastForward(4100);
  await expect(page.locator('#fullscreenControls')).toBeHidden();
  await expect(page.locator('#playerNotice')).toBeHidden();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#leaveFullscreen')).toBeVisible();
  await expect(page.locator('#leaveFullscreen')).toBeFocused();
  await page.clock.fastForward(4100);
  await expect(page.locator('#fullscreenControls')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('body')).not.toHaveClass('fullscreen');
  await page.locator('#play').click();
  await expect(page.locator('#play')).toHaveText('Play');
  expect(await page.evaluate(() => window.__playerConfig.streaming.bufferBehind)).toBe(10);
});

test('denied playback never loads a catalog URL or renders backend purchase directions', async ({ page }) => {
  await setup(page, { deny: true });
  await page.locator('.channel').nth(1).click();
  await expect(page.locator('#dialog')).toBeVisible();
  expect(await page.evaluate(() => window.__loadedStreams)).toEqual([]);
  await expect(page.locator('#dialogText')).toContainText('Please call 1 888-927-4504 or visit https://haititvonline.com to watch all channels.');
  const deviceId = (await page.locator('#deviceId').textContent()).replace('Device ID: ', '');
  await expect(page.locator('#dialogText')).toContainText(`Your device ID: ${deviceId}`);
  await expect(page.locator('#dialog a')).toHaveCount(0);
  await expect(page.locator('#dialogClose')).toHaveText('Cancel');
});

test('preview expires after 20 seconds, keeps access dialog open and cannot resume', async ({ page }) => {
  await page.clock.install();
  await setup(page);
  await page.locator('.channel').nth(1).click();
  await expect(page.locator('#play')).toHaveText('Pause');
  await page.locator('#fullscreen').click();
  await page.clock.fastForward(20100);
  await expect(page.locator('#status')).toContainText('Preview ended');
  await expect(page.locator('#play')).toHaveText('Play');
  await expect(page.locator('#dialog')).toBeVisible();
  await expect(page.locator('#dialogClose')).toHaveText('Cancel');
  expect(await page.locator('#video').evaluate(video => video.paused && !video.hasAttribute('src'))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.__destroyedPlayers || 0)).toBe(1);
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'MediaPlay', bubbles: true })));
  // Simulate a late/native playback attempt as well as the remote button.
  await page.locator('#video').evaluate(video => video.play());
  expect(await page.locator('#video').evaluate(video => video.paused)).toBe(true);
  await page.clock.fastForward(180000);
  await expect(page.locator('#dialog')).toBeVisible();
  expect(await page.locator('#video').evaluate(video => video.paused)).toBe(true);
  expect(await page.evaluate(() => window.__destroyedPlayers)).toBe(1);
  await page.locator('#dialogClose').click();
  await expect(page.locator('#dialog')).toBeHidden();
  expect(await page.locator('#video').evaluate(video => video.paused)).toBe(true);
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'MediaPlay', bubbles: true })));
  await expect(page.locator('#dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#dialog')).toBeHidden();
  await page.keyboard.press('Escape');
  await page.locator('#retry').click();
  await expect(page.locator('#dialog')).toBeVisible();
  expect(await page.evaluate(() => window.__loadedStreams.length)).toBe(1);
});

test('late authorization responses cannot play the previous channel', async ({ page }) => {
  await setup(page, { hold: true });
  await page.locator('.channel').first().click();
  await page.locator('.channel').nth(2).click();
  await page.evaluate(() => { for (const response of window.__held.reverse()) window.HaitiTV.receive(response); });
  await expect.poll(() => page.evaluate(() => window.__loadedStreams)).toEqual(['https://example.com/other.m3u8']);
});

test('backgrounding cancels pending playback and returning does not autoplay', async ({ page }) => {
  await setup(page, { hold: true });
  await page.locator('.channel').first().click();
  await page.evaluate(() => {
    window.HaitiTV.receive({ type: 'lifecycle', active: false });
    for (const response of window.__held) window.HaitiTV.receive(response);
    window.HaitiTV.receive({ type: 'lifecycle', active: true });
  });
  await expect(page.locator('#play')).toHaveText('Play');
  expect(await page.evaluate(() => window.__loadedStreams)).toEqual([]);
});

test('production Shaka bundle boots and renders catalog without script errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await setup(page, { production: true });
  await expect(page.locator('#launchSplash')).toBeHidden();
  await expect(page.locator('#status')).toHaveText('Select a channel to watch.');
  expect(errors).toEqual([]);
});
