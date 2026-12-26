/* Publicar una página del taller con un enlace. La página se guarda como un solo archivo (cada visita gasta una sola petición)
   y la sirve otro servidor (paginas/worker.js), en otra dirección: así su código nunca comparte sitio con la app, la clave ni los chats. */
export const DIRECCION = 'https://paginas-xiom.whatsapp-servidor.workers.dev/', TOPE = 100;
export const TABLA = 'CREATE TABLE IF NOT EXISTS sitios_publicados (enlace TEXT PRIMARY KEY, chat TEXT NOT NULL UNIQUE, html TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 0, creado INTEGER NOT NULL, actualizado INTEGER NOT NULL)';
export const enlaceDe = negocio => String(negocio || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'pagina';
const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
export function enUnaPieza(archivos, url) {
  const de = r => { const a = archivos.find(x => x.ruta === r || x.ruta.endsWith('/' + r)); return a ? a.contenido : ''; }; let h = de('index.html');
  h = h.replace(/[ \t]*<link rel="stylesheet" href="(css\/[\w-]+\.css)">/g, (_, r) => '  <style>\n' + de(r).replace(/<\/style/gi, '<\\/style') + '\n  </style>');
  /* Los programas iban con «defer»: ahora van al final, cuando la página ya está armada */
  const js = []; h = h.replace(/[ \t]*<script src="(js\/[\w-]+\.js)" defer><\/script>\n?/g, (_, r) => { js.push('<script>\n' + de(r).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--') + '\n</script>\n'); return ''; });
  const i = h.lastIndexOf('</body>'); h = h.slice(0, i) + js.join('') + h.slice(i);
  return h.replace('</title>', () => '</title>\n  <link rel="canonical" href="' + esc(url) + '">\n  <meta property="og:url" content="' + esc(url) + '">');
}
export const quierePublicar = t => { const n = String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); return n.length < 120 && (/^(?:(?:por favor|ya|ahora|quiero|puedes|ok|listo)[ ,]+)*(?:publicala|subela a internet)\b/.test(n) || /^(?:(?:por favor|ya|ahora|quiero|puedes|ok|listo)[ ,]+)*(?:publica|publicar|publicame|sube|subir)\s+(?:la|mi|esta|esa|el|este)\s+(?:pagina|web|sitio)\b/.test(n) || /\b(?:dame|quiero|pasame|necesito)\s+(?:el|un)\s+(?:enlace|link)\s+(?:de|para)\s+(?:la|mi|esta)\s+(?:pagina|web)\b/.test(n)); };
