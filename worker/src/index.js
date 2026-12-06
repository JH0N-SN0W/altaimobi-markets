/** Static asset Worker for Altaimobi Markets */
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon',
};

function guessType(pathname) {
  const i = pathname.lastIndexOf('.');
  if (i < 0) return null;
  return TYPES[pathname.slice(i).toLowerCase()] || null;
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      let pathname = url.pathname;
      if (pathname.includes('..')) return new Response('Bad path', { status: 400 });
      if (pathname === '/') pathname = '/index.html';
      if (!env.ASSETS) return new Response('ASSETS binding missing', { status: 500 });
      let assetPath = pathname;
      let res = await env.ASSETS.fetch(new URL(assetPath, url.origin));
      if (res.status === 404 && !pathname.includes('.')) {
        assetPath = pathname.replace(/\/?$/, '/') + 'index.html';
        res = await env.ASSETS.fetch(new URL(assetPath, url.origin));
      }
      const headers = new Headers(res.headers);
      const ctype = guessType(assetPath) || guessType(pathname);
      if (ctype) headers.set('content-type', ctype);
      headers.set('x-altaimobi-site', 'markets');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    } catch (err) {
      return new Response(String(err && err.stack || err), { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  },
};
