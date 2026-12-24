export const PREVIEW_MS = 20_000;
const previewReasons = new Set([
  'DEVICE_NOT_AUTHORIZED', 'USER_INACTIVE', 'SUBSCRIPTION_EXPIRED',
  'SUBSCRIPTION_SCHEDULED', 'PACKAGE_INACTIVE', 'PLAN_NOT_PREMIUM',
  'NOT_IN_PACKAGE', 'NO_SUBSCRIPTION', 'NO_ACTIVE_SUBSCRIPTION',
]);

export function mediaUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}

export function catalogFrom(value) {
  if (!Array.isArray(value)) throw new Error('Invalid channel catalog.');
  const seen = new Set();
  return value.filter(item => {
    if (!item || typeof item.id !== 'string' || !item.id || item.id.length > 200 || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  }).map(item => ({
    id: item.id,
    title: typeof item.title === 'string' ? item.title : 'Channel',
    image: mediaUrl(item.image),
    paid: item.paid === true,
    // Catalog URLs are intentionally never used to grant playback.
    allowed: item.allowed === true,
  })).sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
}

export function playbackDecision(item, response) {
  if (!response || response.channelUid !== item.id || typeof response.allowed !== 'boolean') {
    throw new Error('Invalid playback authorization.');
  }
  const url = mediaUrl(response.streamURL);
  if (response.allowed && url) return { url, preview: false };
  if (!response.allowed && item.paid && previewReasons.has(response.lockReason) && url) {
    return { url, preview: true };
  }
  return null;
}

export function createDeviceId(cryptoProvider) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(16);
  cryptoProvider.getRandomValues(bytes);
  // Rejection sampling avoids modulo bias (alphabet has 31 characters).
  let result = '';
  while (result.length < 12) {
    cryptoProvider.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < Math.floor(256 / alphabet.length) * alphabet.length) result += alphabet[byte % alphabet.length];
      if (result.length === 12) break;
    }
  }
  return result;
}

export class PreviewBudget {
  constructor(now = Date.now) { this.now = now; this.deadline = null; this.preview = false; }
  reset(preview) { this.preview = preview; this.deadline = null; }
  start() { if (this.preview && this.deadline === null) this.deadline = this.now() + PREVIEW_MS; }
  expired() { return this.preview && this.deadline !== null && this.now() >= this.deadline; }
  remaining() { return this.deadline === null ? PREVIEW_MS : Math.max(0, this.deadline - this.now()); }
}
