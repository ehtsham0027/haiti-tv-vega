import shaka from 'shaka-player/dist/shaka-player.compiled.js';
import { catalogFrom, playbackDecision, createDeviceId, PreviewBudget } from './core.mjs';

const $ = id => document.getElementById(id);
const video = $('video');
const APP_TITLE = 'Haiti TV Channel';
const APP_VERSION = typeof __VEGA_APP_VERSION__ === 'undefined' ? '24.0.0' : __VEGA_APP_VERSION__;
const BUILD_NUMBER = typeof __VEGA_BUILD_NUMBER__ === 'undefined' ? '27' : __VEGA_BUILD_NUMBER__;
const pending = new Map();
let requestId = 0;
let selection = 0;
let catalogRequest = 0;
let selected = null;
let channels = [];
let active = true;
let suspended = false;
let allowedToPlay = false;
let deviceId = '';
let player = null;
let playbackQueue = Promise.resolve();
let fullscreen = false;
let dialogAction = null;
let priorFocus = null;
let fullscreenTimer = null;
let previewStopped = false;
const budget = new PreviewBudget();

function post(value) {
  if (!window.ReactNativeWebView) throw new Error('Open this app through the Vega application.');
  window.ReactNativeWebView.postMessage(JSON.stringify(value));
}

function request(method, channelId) {
  return new Promise((resolve, reject) => {
    const id = ++requestId;
    const timeout = setTimeout(() => {
      pending.delete(id);
      reject(new Error('The request timed out. Please retry.'));
    }, 25000);
    pending.set(id, { resolve, reject, timeout });
    try { post({ type: 'request', id, method, deviceId, channelId }); }
    catch (error) { clearTimeout(timeout); pending.delete(id); reject(error); }
  });
}

function setStatus(text) {
  $('status').textContent = text;
  $('playerNotice').textContent = text;
  if (fullscreen) showFullscreenControls();
}

function showFullscreenControls() {
  clearTimeout(fullscreenTimer);
  document.body.classList.remove('fullscreen-idle');
  if (!fullscreen) return;
  fullscreenTimer = setTimeout(() => {
    if (!fullscreen || video.paused || !$('dialog').hidden) return;
    // Keep focus in the player instead of on an invisible remote-control button.
    $('video').focus();
    document.body.classList.add('fullscreen-idle');
  }, 4000);
}

function pause() {
  video.pause();
  $('play').textContent = 'Play';
  if (fullscreen) showFullscreenControls();
}

function expirePreview() {
  if (!budget.expired()) return false;
  if (previewStopped) return true;
  previewStopped = true;
  allowedToPlay = false;
  pause();
  // Detach the media source immediately, even if player cleanup is queued.
  // A late media event or remote Play must not resume an expired preview.
  video.removeAttribute('src');
  video.load();
  setStatus('Preview ended. This channel requires access on your existing account.');
  // Pausing alone keeps Shaka fetching/retaining the expired preview's buffers.
  playbackQueue = playbackQueue.catch(() => {}).then(resetPlayer).catch(() => {});
  // No dismissal timer: only an explicit Cancel/Back closes this dialog.
  accessInformation();
  return true;
}

function suspend() {
  active = false;
  suspended = true;
  // Invalidate in-flight authorizations before the platform suspends JavaScript.
  selection++;
  allowedToPlay = false;
  pause();
}

window.HaitiTV = {
  receive(message) {
    if (message?.type === 'lifecycle') {
      if (!message.active) suspend();
      else { active = true; expirePreview(); }
      return;
    }
    if (message?.type !== 'response') return;
    const entry = pending.get(message.id);
    if (!entry) return;
    clearTimeout(entry.timeout);
    pending.delete(message.id);
    if (message.error) entry.reject(new Error(message.error));
    else entry.resolve(message.payload);
  },
  suspend,
};

function accessInformation() {
  showDialog(APP_TITLE, `To watch all channels, visit:\nhttps://haititvonline.com\n\nYour device ID: ${deviceId}`, null, 'Cancel');
}

function deviceInformation() {
  // Menu/device information must never replace an already-open access dialog.
  if (!$('dialog').hidden) return;
  accessInformation();
}

function showDialog(title, text, action = null, closeLabel = 'Close') {
  pause();
  if ($('dialog').hidden) priorFocus = document.activeElement;
  $('dialogTitle').textContent = title;
  $('dialogText').textContent = text;
  dialogAction = action;
  $('dialogCancel').hidden = !action;
  $('dialogClose').textContent = action ? 'Exit' : closeLabel;
  $('dialog').hidden = false;
  (action ? $('dialogCancel') : $('dialogClose')).focus();
}

function closeDialog() {
  $('dialog').hidden = true;
  dialogAction = null;
  if (priorFocus?.isConnected && !priorFocus.disabled) priorFocus.focus();
  else $('settings').focus();
}

function setFullscreen(value) {
  fullscreen = value;
  document.body.classList.toggle('fullscreen', value);
  showFullscreenControls();
  if (value) $('leaveFullscreen').focus();
  else (document.querySelector('.channel[aria-current="true"]') || $('fullscreen')).focus();
}

async function play() {
  if (!active || document.hidden || !$('dialog').hidden) return;
  if (expirePreview()) { accessInformation(); return; }
  if (!allowedToPlay || suspended) {
    if (selected) await selectChannel(selected);
    return;
  }
  try { await video.play(); } catch { setStatus('Playback could not start. Select the channel again.'); }
}

function seek(seconds) {
  if (!active || !allowedToPlay || expirePreview() || budget.preview || !video.seekable.length) return;
  const index = video.seekable.length - 1;
  const start = video.seekable.start(index);
  const end = video.seekable.end(index);
  video.currentTime = Math.max(start, Math.min(end, video.currentTime + seconds));
}

async function resetPlayer() {
  if (player) { const previous = player; player = null; await previous.destroy(); }
  video.removeAttribute('src');
  video.load();
}

function playbackError() {
  allowedToPlay = false;
  pause();
  setStatus('This stream could not be played. Select the channel again, or choose another channel.');
  playbackQueue = playbackQueue.catch(() => {}).then(resetPlayer).catch(() => {});
}

async function loadAuthorized(item, decision, token) {
  await resetPlayer();
  if (token !== selection || !active) return;
  if (!shaka.Player.isBrowserSupported()) throw new Error('Unsupported player.');
  player = new shaka.Player();
  await player.attach(video);
  if (token !== selection || !active) return;
  player.addEventListener('error', () => { if (token === selection) playbackError(); });
  player.configure({ streaming: { bufferingGoal: 10, rebufferingGoal: 2, bufferBehind: 10 } });
  await player.load(decision.url);
  if (token !== selection || !active || document.hidden) { pause(); return; }
  previewStopped = false;
  allowedToPlay = true;
  $('placeholder').hidden = true;
  $('play').disabled = false;
  $('fullscreen').disabled = false;
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: item.title, artist: APP_TITLE });
  }
  setStatus(decision.preview ? '20-second preview · Access required for full playback.' : 'Live television');
  await play();
}

async function selectChannel(item) {
  const token = ++selection;
  selected = item;
  suspended = false;
  allowedToPlay = false;
  pause();
  // A retry of the same preview retains its original expiry.
  if (budget.channelId !== item.id) { budget.reset(false); budget.channelId = item.id; }
  $('channelTitle').textContent = item.title;
  $('play').disabled = true;
  $('fullscreen').disabled = true;
  $('placeholder').hidden = false;
  for (const button of document.querySelectorAll('.channel')) button.setAttribute('aria-current', String(button.dataset.channelId === item.id));
  setStatus('Checking channel access…');
  try {
    const response = await request('authorize', item.id);
    if (token !== selection || !active || document.hidden) return;
    const decision = playbackDecision(item, response);
    if (!decision) { setStatus('This channel is not available for this device.'); accessInformation(); return; }
    if (decision.preview) {
      budget.preview = true;
      if (expirePreview()) { accessInformation(); return; }
    } else budget.reset(false);
    playbackQueue = playbackQueue.catch(() => {}).then(async () => {
      if (token !== selection || !active) return;
      await loadAuthorized(item, decision, token);
    });
    await playbackQueue;
  } catch {
    if (token === selection) playbackError();
  }
}

function renderChannels() {
  const container = $('channels');
  container.replaceChildren();
  $('count').textContent = `(${channels.length})`;
  for (const item of channels) {
    const row = document.createElement('div');
    row.setAttribute('role', 'listitem');
    const button = document.createElement('button');
    button.className = 'channel';
    button.dataset.channelId = item.id;
    button.setAttribute('aria-current', String(selected?.id === item.id));
    if (item.image) {
      const image = document.createElement('img'); image.alt = ''; image.loading = 'lazy'; image.src = item.image;
      image.addEventListener('error', () => { image.hidden = true; });
      button.append(image);
    }
    const name = document.createElement('span'); name.className = 'name'; name.textContent = item.title; button.append(name);
    if (item.paid) { const badge = document.createElement('span'); badge.className = 'badge'; badge.textContent = item.allowed ? 'Included' : 'Preview'; button.append(badge); }
    button.addEventListener('click', () => selectChannel(item));
    row.append(button); container.append(row);
  }
}

async function refresh() {
  const token = ++catalogRequest;
  $('refresh').disabled = true;
  if (!selected) setStatus('Loading channels…');
  try {
    const result = catalogFrom(await request('catalog'));
    if (token !== catalogRequest) return;
    channels = result;
    renderChannels();
    // Refreshing the catalog invalidates prior playback and rechecks its access.
    if (selected) {
      const current = channels.find(item => item.id === selected.id);
      if (current) await selectChannel(current);
      else { selection++; selected = null; allowedToPlay = false; pause(); await resetPlayer(); setStatus('This channel is no longer available. Choose another channel.'); }
    } else setStatus(channels.length ? 'Select a channel to watch.' : 'No channels are available. Press Refresh channels to retry.');
    if ($('dialog').hidden && !fullscreen && !document.querySelector('.channel:focus')) {
      (document.querySelector('.channel') || $('refresh')).focus();
    }
  } catch { setStatus('Unable to load channels. Check your connection, then press Refresh channels.'); }
  finally { if (token === catalogRequest) $('refresh').disabled = false; }
}

function candidates() {
  const scope = !$('dialog').hidden ? $('dialog') : fullscreen ? $('screen') : document;
  return Array.from(scope.querySelectorAll('button:not(:disabled)')).filter(element => !element.hidden && element.getClientRects().length);
}

function moveFocus(key) {
  const current = document.activeElement;
  const buttons = candidates();
  if (!buttons.includes(current)) { buttons[0]?.focus(); return; }
  const box = current.getBoundingClientRect();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  let best = null;
  let score = Infinity;
  for (const button of buttons) {
    if (button === current) continue;
    const target = button.getBoundingClientRect();
    const dx = target.x + target.width / 2 - x;
    const dy = target.y + target.height / 2 - y;
    const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
    const distance = horizontal ? dx : dy;
    if ((key === 'ArrowLeft' || key === 'ArrowUp') ? distance >= -1 : distance <= 1) continue;
    const nextScore = Math.abs(distance) + Math.abs(horizontal ? dy : dx) * 3;
    if (nextScore < score) { score = nextScore; best = button; }
  }
  best?.focus();
  best?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

$('settings').onclick = deviceInformation;
$('refresh').onclick = refresh;
$('play').onclick = () => video.paused ? play() : pause();
$('fullscreen').onclick = () => setFullscreen(true);
$('leaveFullscreen').onclick = () => setFullscreen(false);
$('dialogCancel').onclick = closeDialog;
$('dialogClose').onclick = () => { const action = dialogAction; closeDialog(); action?.(); };

document.addEventListener('keydown', event => {
  const key = event.key;
  const code = event.keyCode;
  if (fullscreen && $('dialog').hidden) {
    const wasIdle = document.body.classList.contains('fullscreen-idle');
    showFullscreenControls();
    if (wasIdle && (key.startsWith('Arrow') || key === 'Enter')) {
      event.preventDefault();
      $('leaveFullscreen').focus();
      return;
    }
  }
  if (key.startsWith('Arrow')) { event.preventDefault(); moveFocus(key); return; }
  if (key === 'Escape' || key === 'GoBack' || code === 27 || key === 'BrowserBack') {
    event.preventDefault();
    if (!$('dialog').hidden) closeDialog();
    else if (fullscreen) setFullscreen(false);
    else showDialog(`Exit ${APP_TITLE}?`, 'Return to the Fire TV home screen?', () => post({ type: 'exit' }));
    return;
  }
  if (key === 'ContextMenu' || code === 93) { event.preventDefault(); deviceInformation(); return; }
  const media = ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaStop', 'MediaFastForward', 'MediaRewind'].includes(key) || [179, 227, 228].includes(code);
  if (!media) return;
  event.preventDefault();
  if (!$('dialog').hidden) return;
  if (key === 'MediaPause' || key === 'MediaStop') pause();
  else if (key === 'MediaFastForward' || code === 228) seek(10);
  else if (key === 'MediaRewind' || code === 227) seek(-10);
  else if (key === 'MediaPlay') play();
  else if (video.paused) play(); else pause();
});

video.addEventListener('playing', () => {
  if (!active || !allowedToPlay || !$('dialog').hidden || document.hidden || expirePreview()) { pause(); return; }
  budget.start();
  $('play').textContent = 'Pause';
  if (fullscreen) showFullscreenControls();
});
video.addEventListener('pause', () => { $('play').textContent = 'Play'; if (fullscreen) showFullscreenControls(); });
video.addEventListener('error', () => { if (allowedToPlay) playbackError(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend();
  else { active = true; expirePreview(); }
});
window.addEventListener('pagehide', suspend);
window.addEventListener('offline', () => { suspend(); setStatus('Connection lost. Reconnect and select the channel again.'); });
setInterval(expirePreview, 200);
setInterval(() => { $('clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }, 1000);
if ('mediaSession' in navigator) {
  for (const [name, handler] of Object.entries({ play, pause, stop: pause, seekbackward: () => seek(-10), seekforward: () => seek(10) })) {
    try { navigator.mediaSession.setActionHandler(name, handler); } catch { /* Device may not expose every action. */ }
  }
}

async function boot() {
  $('buildInfo').textContent = `v${APP_VERSION} · Build ${BUILD_NUMBER}`;
  try {
    const stored = localStorage.getItem('haiti-tv-device-id-v1');
    deviceId = /^[A-Z0-9]{6,64}$/.test(stored || '') ? stored : createDeviceId(crypto);
    localStorage.setItem('haiti-tv-device-id-v1', deviceId);
    // Fail closed if the persistent store does not retain the identifier.
    if (localStorage.getItem('haiti-tv-device-id-v1') !== deviceId) throw new Error('Storage unavailable.');
    $('deviceId').textContent = `Device ID: ${deviceId}`;
    shaka.polyfill.installAll();
    post({ type: 'ready' });
    await refresh();
  } catch {
    setStatus(`${APP_TITLE} could not initialize its device storage. Close and reopen the app.`);
    $('settings').focus();
  } finally {
    $('launchSplash').hidden = true;
  }
}

boot();
