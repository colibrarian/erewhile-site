// Erewhile Digital — /api/offer (Cloudflare Pages Function).
// POST {code} -> 200 {html} with the client's offer page if the code is valid, 403 if not.
// The offer pages live in functions/_offers/ and are never served as static files,
// so nobody can open an offer without its code.
// Settings in the Pages project (Settings -> Variables and Secrets):
//   OFFER_CODES  secret, comma-separated "code:offer" pairs, e.g. "482193:elisyntea,730215:other"
//                (6-digit code, offer = file name in functions/_offers without .html)
import elisyntea from '../_offers/elisyntea.html';

const OFFERS = { elisyntea };

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

function offerFor(env, code) {
  if (!/^\d{6}$/.test(String(code))) return null;
  for (const pair of String(env.OFFER_CODES || '').split(',')) {
    const [c, name] = pair.split(':').map(s => (s || '').trim());
    if (c === String(code) && OFFERS[name]) return OFFERS[name];
  }
  return null;
}

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: 'bad request' }, 400); }
  const html = offerFor(env, b.code);
  if (!html) {
    await new Promise(r => setTimeout(r, 800)); // slows down code guessing
    return json({ ok: false, error: 'bad code' }, 403);
  }
  return json({ ok: true, html });
}

export const onRequest = () => json({ ok: false, error: 'method not allowed' }, 405);
