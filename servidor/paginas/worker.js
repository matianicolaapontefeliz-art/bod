/* Sirve las páginas que se publicaron desde XIOM.IA. Solo lee: no conoce la clave ni tiene ninguna otra función. */
const CAB = { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'none'; object-src 'none'", 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };
const aviso = (t, n) => new Response('<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' + t + '</title><body style="font:18px/1.5 system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0;padding:24px;text-align:center"><h1 style="font-size:1.4rem">' + t + '</h1></body></html>', { status: n, headers: { ...CAB, 'Cache-Control': 'no-store' } });
export default {
  async fetch(req, env) {
    if (!/^(GET|HEAD)$/.test(req.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    const m = new URL(req.url).pathname.match(/^\/([a-z0-9-]{1,50})(\/?)$/); if (!m) return aviso('Esta página no existe', 404);
    try {
      const f = await env.DB.prepare('SELECT html, actualizado FROM sitios_publicados WHERE enlace = ?1').bind(m[1]).first(); if (!f) return aviso('Esta página no existe o ya no está publicada', 404);
      const etag = '"' + f.actualizado + '-' + f.html.length + '"', h = { ...CAB, ETag: etag, 'Cache-Control': 'no-cache' };
      if ((req.headers.get('If-None-Match') || '').replace(/^W\//, '') === etag) return new Response(null, { status: 304, headers: h });
      return new Response(req.method === 'HEAD' ? null : f.html, { headers: h });
    } catch (e) { console.log('paginas', e.message); return aviso('La página no está disponible ahora. Intenta en unos minutos.', 503); }
  },
};
