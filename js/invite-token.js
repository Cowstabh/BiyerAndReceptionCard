// Compact UTF-8 safe opaque invite token encoder/decoder with integrity tag.
// Encodes { n: guestName, t: tone ('family' | 'elder' | 'friend'), p: optionalPersonalNote }.

const SALT = 'KS-240227-RP';
const VALID_TONES = new Set(['family', 'elder', 'friend']);

function fnv1aHex(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36).padStart(6, '0').slice(0, 5);
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url) {
  const padLen = (4 - (b64url.length % 4)) % 4;
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export function encodeInviteToken(rawName, tone = 'family', rawNote = '') {
  const name = (rawName || '').trim().slice(0, 64);
  if (!name) return '';
  const safeTone = VALID_TONES.has(tone) ? tone : 'family';
  const note = (rawNote || '').trim().slice(0, 110);

  const data = note ? { n: name, t: safeTone, p: note } : { n: name, t: safeTone };
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const payload = toBase64Url(bytes);
  const sig = fnv1aHex(`${SALT}:${payload}`);
  return `${payload}.${sig}`;
}

export function decodeInviteToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.trim().split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  if (fnv1aHex(`${SALT}:${payload}`) !== sig) return null;

  try {
    const bytes = fromBase64Url(payload);
    const text = new TextDecoder().decode(bytes).trim();
    if (!text) return null;

    if (text.startsWith('{')) {
      const parsed = JSON.parse(text);
      const name = typeof parsed.n === 'string' ? parsed.n.trim().slice(0, 64) : '';
      if (!name) return null;
      const tone = VALID_TONES.has(parsed.t) ? parsed.t : 'family';
      const note = typeof parsed.p === 'string' ? parsed.p.trim().slice(0, 110) : '';
      return { name, tone, note };
    }

    // Backwards compatibility with plain string tokens
    return { name: text.slice(0, 64), tone: 'family', note: '' };
  } catch {
    return null;
  }
}
