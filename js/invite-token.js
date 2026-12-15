// Clean human-readable invite link encoder/decoder with integrity tag.
// Works identically in browsers and Cloudflare Workers (edge HTMLRewriter).
// Produces trustworthy links like `/?for=Anirban-Mama-and-Family.f9x2k`
// while preserving full backwards compatibility with legacy `?to=` links.

const SALT = 'KS-240227-RP';
const VALID_TONES = new Set(['family', 'elder', 'friend']);
const TONE_CODES = { family: 'f', elder: 'e', friend: 'r' };
const CODE_TO_TONE = { f: 'family', e: 'elder', r: 'friend' };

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

function nameToSlug(rawName) {
  return rawName
    .trim()
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\./g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

function slugToDisplayName(slug) {
  return slug
    .replace(/-and-/gi, ' & ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64);
}

// Legacy opaque ?to= encoder kept exported for backwards compatibility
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

    return { name: text.slice(0, 64), tone: 'family', note: '' };
  } catch {
    return null;
  }
}

// Clean human-readable query builder: `?for=Anirban-Mama-and-Family.f9x2k` (+ optional `&m=...`)
export function buildFriendlyInviteQuery(rawName, tone = 'family', rawNote = '') {
  const cleanName = (rawName || '').trim().slice(0, 64);
  if (!cleanName) return '';
  const safeTone = VALID_TONES.has(tone) ? tone : 'family';
  const note = (rawNote || '').trim().slice(0, 110);

  const slug = nameToSlug(cleanName);
  if (!slug) return '';

  const noteEncoded = note ? toBase64Url(new TextEncoder().encode(note)) : '';
  const toneCode = TONE_CODES[safeTone] || 'f';
  const sig = fnv1aHex(`${SALT}:for:${slug}:${toneCode}:${noteEncoded}`);
  const baseQuery = `?for=${encodeURIComponent(slug)}.${toneCode}${sig}`;
  return noteEncoded ? `${baseQuery}&m=${noteEncoded}` : baseQuery;
}

export function decodeFriendlyForParam(forValue, noteParam = '') {
  if (!forValue || typeof forValue !== 'string') return null;
  const lastDot = forValue.lastIndexOf('.');
  if (lastDot <= 0) return null;

  const slug = forValue.slice(0, lastDot).trim();
  const tag = forValue.slice(lastDot + 1).trim();
  if (!slug || tag.length !== 6) return null;

  const toneCode = tag[0];
  const sig = tag.slice(1);
  const tone = CODE_TO_TONE[toneCode];
  if (!tone) return null;

  const noteEncoded = (noteParam || '').trim();
  if (fnv1aHex(`${SALT}:for:${slug}:${toneCode}:${noteEncoded}`) !== sig) return null;

  const name = slugToDisplayName(slug);
  if (!name) return null;

  let note = '';
  if (noteEncoded) {
    try {
      note = new TextDecoder().decode(fromBase64Url(noteEncoded)).trim().slice(0, 110);
    } catch {
      return null;
    }
  }

  return { name, tone, note };
}

export function decodeInviteFromParams(searchParams) {
  if (!searchParams) return null;
  const forVal = searchParams.get('for');
  if (forVal) {
    const decoded = decodeFriendlyForParam(forVal, searchParams.get('m') || '');
    if (decoded) return decoded;
  }
  const toVal = searchParams.get('to');
  if (toVal) {
    return decodeInviteToken(toVal);
  }
  return null;
}
