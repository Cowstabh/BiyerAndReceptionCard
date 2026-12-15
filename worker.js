import { decodeInviteFromParams } from './js/invite-token.js';

const DEFAULT_TITLE = 'Sneha & Kaustabh — Shubho Bibaho (শুভ বিবাহ)';
const DEFAULT_DESC =
  'Sri Subir Bhattacharya & Srimati Mousumi Bhattacharya warmly invite you to the Shubho Bibaho of their only daughter Sneha with Kaustabh • Monday, 22 Feb 2027, 7:00 PM IST at The Prarthana Banquet, Barrackpore.';

function buildGuestOgMeta(invite) {
  if (!invite) {
    return { title: DEFAULT_TITLE, description: DEFAULT_DESC };
  }
  const prefix =
    invite.tone === 'elder'
      ? `For Respected ${invite.name}`
      : invite.tone === 'friend'
        ? `For Dearest ${invite.name}`
        : `Specially for ${invite.name}`;

  const title = `${prefix} — Sneha & Kaustabh's Shubho Bibaho`;
  const description = invite.note
    ? `"${invite.note}" • Monday, 22 Feb 2027, 7:00 PM IST • The Prarthana Banquet, Barrackpore.`
    : DEFAULT_DESC;

  return { title, description };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const assetResponse = await env.ASSETS.fetch(request);

    if (url.pathname === '/create' || url.pathname === '/create.html') {
      const headers = new Headers(assetResponse.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      headers.set('Cache-Control', 'no-store');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    const contentType = assetResponse.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      return assetResponse;
    }

    const invite = decodeInviteFromParams(url.searchParams);
    const { title, description } = buildGuestOgMeta(invite);
    const ogImageUrl = `${url.origin}/assets/img/og-biye-preview.jpg`;
    const canonicalUrl = url.href;

    return new HTMLRewriter()
      .on('title', {
        element(el) {
          if (invite) el.setInnerContent(title);
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute('content', title);
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', description);
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', ogImageUrl);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', canonicalUrl);
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', title);
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', description);
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', ogImageUrl);
        },
      })
      .transform(assetResponse);
  },
};
