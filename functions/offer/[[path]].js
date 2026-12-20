// Offer gate URLs look like /offer/2417/ (any 3–4 digit number).
// The number is only part of the address; the 6-digit code decides which offer opens.
// Bare /offer/ and any other path go to the homepage.
export async function onRequest({ request, env, params }) {
  const parts = Array.isArray(params.path) ? params.path.filter(Boolean) : [];
  const url = new URL(request.url);
  if (parts.length === 1 && /^\d{3,4}$/.test(parts[0])) {
    if (!url.pathname.endsWith('/')) {
      return Response.redirect(`${url.origin}/offer/${parts[0]}/${url.search}`, 301);
    }
    return env.ASSETS.fetch(new Request(new URL('/offer/', url), request));
  }
  return Response.redirect(`${url.origin}/`, 302);
}
