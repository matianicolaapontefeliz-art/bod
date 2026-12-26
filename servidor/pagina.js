/* Piezas puras para las páginas web que arma XIOM.IA (sin red ni base de datos: se prueban solas con pagina.test.mjs).

   La página se escribe por partes: primero el HTML y después los estilos y el JavaScript PARA ese HTML. Antes a esas partes se les mandaban
   solo los primeros 12.000 a 14.000 caracteres del HTML, y las páginas miden de 20.000 a 36.000: la segunda mitad quedaba sin estilos y con
   botones muertos (medido en 6 páginas reales: 62 % de las clases sin estilo en la parte que no se veía, 4 % en la que sí). */

const UTILES = /^(class|id|type|name|for|role|required|open|hidden|aria-controls|aria-expanded|data-[\w-]+)$/i;

/* El HTML completo en miniatura: todas las etiquetas con sus clases e ids, sin lo que no sirve para dar estilo o programar */
function miniatura(html, letrasTexto) {
  let t = String(html || '');
  const cuerpo = t.match(/<body\b[\s\S]*$/i); if (cuerpo) t = cuerpo[0];
  t = t.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, '');
  t = t.replace(/<svg\b([^>]*)>[\s\S]*?<\/svg\s*>/gi, (_, a) => '<svg' + (a.match(/\sclass="[^"]*"/i) || [''])[0] + '/>');
  t = t.replace(/<([a-z][\w-]*)\b([^>]*?)(\/?)>/gi, (_, et, attrs) => {
    let r = '';
    for (const m of attrs.matchAll(/([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      const k = m[1].toLowerCase(), v = m[2] ?? m[3] ?? m[4];
      if (k === 'href') { if (v && (v[0] === '#' || /^(tel|mailto|https:\/\/wa\.me)/.test(v))) r += ' href="' + v.slice(0, 40) + '"'; }
      else if (UTILES.test(k)) r += v === undefined || v === '' ? ' ' + k : ' ' + k + '="' + (/^(class|id)$/.test(k) ? v.trim().replace(/\s+/g, ' ') : v.slice(0, 40)) + '"';
    }
    return '<' + et.toLowerCase() + r + '>';
  });
  /* los textos solo se asoman: sirven para saber qué es cada cosa */
  t = t.replace(/>([^<]+)</g, (_, x) => { x = x.replace(/\s+/g, ' ').trim(); return '>' + (x.length > letrasTexto ? x.slice(0, letrasTexto) + '…' : x) + '<'; });
  return t.replace(/<\/(?:li|p|a|span|h[1-6]|button|label|option|strong|em|small|dt|dd|figcaption|td|th)>/g, '</>').replace(/<(br|hr|wbr)>/g, '').trim();
}

export const clasesDe = html => [...new Set([...String(html).matchAll(/\sclass="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)).filter(Boolean))];
export const idsDe = html => [...new Set([...String(html).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))];

/* Bloques hermanos iguales y seguidos (tarjetas, platos, preguntas): se deja el primero y se dice cuántos hay */
function juntarRepetidos(t) {
  const firma = x => x.replace(/>[^<]*</g, '><').replace(/ (id|href|for|name|data-[\w-]+|aria-controls)="[^"]*"/g, '');
  for (const et of ['details', 'article', 'li', 'figure', 'blockquote', 'tr', 'div']) {
    const cierre = et === 'li' ? '</>' : '</' + et + '>';
    const partes = []; let i = 0;
    while (i < t.length) {
      const a = t.indexOf('<' + et, i); if (a < 0) break;
      let n = 0, p = a, f = -1;
      if (et === 'li') { const s = t.indexOf('<li', a + 3), u = t.slice(a, s < 0 ? undefined : s).lastIndexOf('</>'); f = u < 0 ? -1 : a + u + 3; }
      else for (;;) { const x = t.indexOf('<' + et, p), y = t.indexOf(cierre, p); if (y < 0) break; if (x >= 0 && x < y) { n++; p = x + et.length + 1; } else { n--; p = y + cierre.length; if (n === 0) { f = p; break; } } }
      if (f < 0) { i = a + et.length + 1; continue; }
      partes.push([a, f]); i = et === 'div' ? a + 4 : f;
    }
    /* de atrás hacia adelante para no mover las posiciones que faltan */
    for (let k = partes.length - 1; k > 0; k--) {
      let j = k; while (j > 0 && t.slice(partes[j - 1][1], partes[j][0]).trim() === '' && firma(t.slice(...partes[j - 1])) === firma(t.slice(...partes[j]))) j--;
      if (k - j >= 1) { const ids = idsDe(t.slice(partes[j][1], partes[k][1])); t = t.slice(0, partes[j][1]) + '<!-- y ' + (k - j) + ' más igual' + (k - j > 1 ? 'es' : '') + (ids.length ? ' con id ' + ids.join(', ') : '') + ' -->' + t.slice(partes[k][1]); k = j; }
    }
  }
  return t;
}

/* La estructura COMPLETA de la página en `max` letras. Ninguna clase ni id se queda fuera: si algo no cabe, va en una lista al final */
export function esqueleto(html, max = 14000) {
  let t = '';
  for (const paso of [() => miniatura(html, 32), () => juntarRepetidos(miniatura(html, 22)), () => juntarRepetidos(miniatura(html, 0))]) { t = paso(); if (t.length <= max) break; }
  const cuerpo = String(html).replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, ''), clases = clasesDe(cuerpo), ids = idsDe(cuerpo);
  const lista = de => { const c = new Set(clasesDe(de)), i = idsDe(de).join('\n') + de.replace(/<!--[\s\S]*?-->/g, m => '\n' + m), fc = clases.filter(x => !c.has(x)), fi = ids.filter(x => !i.includes(x)); return (fc.length ? '\nMás clases que usa la página: ' + fc.map(x => '.' + x).join(' ') : '') + (fi.length ? '\nMás ids que usa la página: ' + fi.map(x => '#' + x).join(' ') : ''); };
  if (t.length > max) { const reserva = Math.min(Math.round(max * 0.4), lista(t.slice(0, Math.round(max * 0.6))).length + 40); t = t.slice(0, max - reserva); t = t.slice(0, t.lastIndexOf('<')); }
  return t + lista(t);
}

/* ---------- Enlaces y botones que no llevan a ninguna parte ---------- */
const plano = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const palabras = t => plano(t).split(/[^a-z0-9]+/).filter(w => w.length > 3);
/* «pedir» y «pedidos», «reservar» y «reserva»: comparten al menos 4 letras del principio y el 70 % de la más corta */
const parecidas = (a, b) => { let k = 0; while (k < a.length && a[k] === b[k]) k++; return k >= 4 && k >= 0.7 * Math.min(a.length, b.length); };
/* Cada «#seccion» que no existe se lleva a la sección que más se parece (por su nombre, su título o el texto del botón); si ninguna, a contacto */
export function arreglarEnlaces(html) {
  let t = String(html || '');
  const ids = new Set(idsDe(t)); let arreglados = 0;
  const secciones = [...t.matchAll(/<(section|main|footer|article|div|form)\b[^>]*\sid="([^"]+)"[^>]*>/gi)].map(m => ({ id: m[2], et: m[1].toLowerCase(), w: palabras(m[2]), titulo: palabras((t.slice(m.index, m.index + 900).match(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/i) || [])[1]?.replace(/<[^>]+>/g, ' ')) }));
  if (!secciones.length) return { html: t, arreglados };
  const contacto = (secciones.find(s => /contact|reserva|cita|cotiza|formulario/.test(plano(s.id))) || secciones.filter(s => s.et === 'section').pop() || secciones[secciones.length - 1]).id;
  const destino = (pide, texto) => {
    const a = palabras(pide), b = palabras(texto); let mejor = null, p = 0;
    for (const s of secciones) { const n = a.filter(w => s.w.some(x => parecidas(w, x))).length * 3 + a.filter(w => s.titulo.some(x => parecidas(w, x))).length * 2 + b.filter(w => s.w.some(x => parecidas(w, x))).length * 2 + b.filter(w => s.titulo.some(x => parecidas(w, x))).length; if (n > p) { p = n; mejor = s.id; } }
    return mejor || contacto;
  };
  t = t.replace(/<a\b([^>]*?)\shref="#([^"]*)"([^>]*)>([\s\S]*?)<\/a>/gi, (todo, antes, id, despues, dentro) => {
    if (id && ids.has(id)) return todo;
    const texto = dentro.replace(/<[^>]+>/g, ' ').trim(), boton = /\b(btn|boton|button|cta)/i.test(plano(antes + despues));
    /* un «#» solo es normal en el logotipo o en redes sociales (falta el dato); en un botón con texto es un botón muerto */
    if (!id && !(boton && texto)) return todo;
    arreglados++; return '<a' + antes + ' href="#' + destino(id, texto) + '"' + despues + '>' + dentro + '</a>';
  });
  return { html: t, arreglados };
}

/* Enlaza los archivos que de verdad existen, en su orden. Quita primero los enlaces a archivos locales que puso el modelo (pueden faltar, sobrar o estar repetidos) */
export function enlazarArchivos(html, archivos) {
  const t = String(html).replace(/[ \t]*<link\b[^>]*\brel=["']?stylesheet\b[^>]*>[ \t]*\n?/gi, m => (/\bhref=["']?(?:https?:)?\/\//i.test(m) ? m : ''))
    .replace(/[ \t]*<script\b[^>]*\bsrc=["'](?!https?:|\/\/|data:)[^"']*["'][^>]*>\s*<\/script\s*>[ \t]*\n?/gi, '');
  const bloque = archivos.map(a => (/\.css$/.test(a) ? '<link rel="stylesheet" href="' + a + '">' : '<script src="' + a + '" defer></script>')).join('\n') + '\n';
  return /<\/head\s*>/i.test(t) ? t.replace(/<\/head\s*>/i, m => bloque + m) : bloque + t;
}
