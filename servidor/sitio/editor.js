/* Editor sencillo de páginas: qué se puede cambiar a mano (textos, colores y fotos) y cómo se aplica. Solo se tocan los campos de esta lista */
import { normalizarSitio, paleta, telefonoBonito, paraWhatsapp } from './render.js';
const NOMBRES = { portada: 'Portada', catalogo: 'Servicios y productos', nosotros: 'Nosotros', pasos: 'Pasos', preguntas: 'Preguntas frecuentes', galeria: 'Galería', ubicacion: 'Ubicación', contacto: 'Contacto', testimonios: 'Opiniones', planes: 'Planes', llamada: 'Llamada' };
export const MAX_GALERIA = 4;

export function camposDe(s) {
  const l = [], f = (grupo, ruta, etiqueta, valor, largo = 160) => { if (typeof valor === 'string') l.push({ grupo, ruta, etiqueta, valor, largo }); };
  f('El negocio', 'negocio', 'Nombre', s.negocio, 60); f('El negocio', 'lema', 'Frase corta', s.lema, 120);
  f('El negocio', 'whatsapp', 'WhatsApp', s.numeroEjemplo ? '' : telefonoBonito(s.whatsapp), 25); f('El negocio', 'direccion', 'Dirección', s.direccion, 160);
  s.horarios.forEach((h, i) => { f('El negocio', 'horarios.' + i + '.dias', 'Días', h.dias, 40); f('El negocio', 'horarios.' + i + '.horas', 'Horas', h.horas, 60); });
  f('El negocio', 'descripcion', 'Descripción para Google', s.descripcion, 180);
  s.secciones.forEach((x, i) => {
    const g = NOMBRES[x.tipo] || x.titulo || 'Sección', r = 'secciones.' + i + '.';
    f(g, r + 'titulo', 'Título', x.titulo, 90); f(g, r + 'texto', 'Texto', x.texto, 400);
    if (x.boton && typeof x.boton === 'object') f(g, r + 'boton.texto', 'Botón', x.boton.texto, 24);
    for (const k of ['parrafos', 'puntos']) (x[k] || []).forEach((p, j) => f(g, r + k + '.' + j, (k === 'puntos' ? 'Punto ' : 'Párrafo ') + (j + 1), p, 500));
    (x.items || []).forEach((it, j) => { for (const [k, e, n] of [['nombre', 'Nombre', 70], ['titulo', 'Paso', 60], ['p', 'Pregunta', 160], ['r', 'Respuesta', 700], ['texto', 'Descripción', 260], ['precio', 'Precio', 40]]) f(g, r + 'items.' + j + '.' + k, e + ' ' + (j + 1), it[k], n); });
  });
  return l;
}
/* Lugares donde puede ir una foto */
export function fotosDe(s) {
  const de = id => { const f = s.fotos.find(x => x.id === id); return { id, url: (s.fotosUrl || {})[id] || '', alt: f ? f.alt : '' }; }, g = s.secciones.find(x => x.tipo === 'galeria'), l = [{ ...de('logo'), nombre: 'Logo' }, { ...de('portada'), nombre: 'Portada' }];
  if (s.secciones.some(x => x.tipo === 'nosotros')) l.push({ ...de('nosotros'), nombre: 'Nosotros' });
  for (let i = 1; i <= MAX_GALERIA; i++) l.push({ ...de('galeria-' + i), nombre: 'Galería ' + i, galeria: !!g });
  return l;
}
export const coloresDe = s => { const c = paleta(s.colores, s.estilo); return { fondo: c.fondo, texto: c.texto, primario: c.primario, acento: c.acento }; };

/* Devuelve { sitio, dicho } o lanza un error que se le puede mostrar a la persona */
export function aplicarEdicion(sitio, cambios) {
  const s = structuredClone(sitio), c = cambios && typeof cambios === 'object' ? cambios : {}, permitidos = new Map(camposDe(s).map(x => [x.ruta, x])), dicho = [];
  for (const [ruta, v] of Object.entries(c.textos || {})) {
    const campo = permitidos.get(ruta); if (!campo || typeof v !== 'string') continue;
    const valor = v.replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, campo.largo); if (valor === campo.valor) continue;
    if (ruta === 'negocio' && !valor) throw new Error('El nombre del negocio no puede quedar vacío.');
    if (ruta === 'whatsapp') { if (!paraWhatsapp(valor)) throw new Error('Ese WhatsApp no parece completo. Escríbelo así: 809-555-1234.'); s.whatsapp = valor; dicho.push(valor); continue; }
    const p = ruta.split('.'), ultimo = p.pop(); let o = s; for (const k of p) o = o[k]; o[ultimo] = valor; if (valor) dicho.push(valor);
  }
  for (const k of ['fondo', 'texto', 'primario', 'acento']) { const v = (c.colores || {})[k]; if (/^#[0-9a-f]{6}$/i.test(v || '')) s.colores = { ...coloresDe(sitio), ...s.colores, [k]: v }; }
  const lugares = new Set(fotosDe(s).map(x => x.id)); s.fotosUrl = { ...s.fotosUrl }; let galeria = s.secciones.find(x => x.tipo === 'galeria');
  for (const [id, f] of Object.entries(c.fotos || {})) {
    if (!lugares.has(id) || !f) continue;
    if (f.quitar) { delete s.fotosUrl[id]; s.fotos = s.fotos.filter(x => x.id !== id); for (const x of s.secciones) { if (x.foto === id) { x.foto = ''; if (x.tipo === 'portada') x.variante = 'centrada'; } if (x.fotos) x.fotos = x.fotos.filter(y => y !== id); } continue; }
    if (f.url) s.fotosUrl[id] = f.url; if (!s.fotosUrl[id]) continue; if (id === 'logo') continue;
    const alt = String(f.alt || '').trim().slice(0, 120), ya = s.fotos.find(x => x.id === id); if (ya) { if (alt || f.url) ya.alt = alt || 'Foto de ' + s.negocio; } else s.fotos.push({ id, que: 'propia', alt: alt || 'Foto de ' + s.negocio });
    if (id === 'portada' || id === 'nosotros') { const x = s.secciones.find(y => y.tipo === id); if (x) x.foto = id; }
    else { if (!galeria) { const i = s.secciones.findIndex(x => x.tipo === 'ubicacion' || x.tipo === 'contacto'); galeria = { id: 'galeria', tipo: 'galeria', titulo: 'Galería', nav: 'Galería', texto: '', tono: '', fotos: [] }; s.secciones.splice(i < 0 ? s.secciones.length : i, 0, galeria); } if (!galeria.fotos.includes(id)) galeria.fotos.push(id); }
  }
  if (galeria && galeria.fotos.length === 1 && Object.keys(c.fotos || {}).some(k => k.startsWith('galeria') && !c.fotos[k].quitar)) throw new Error('La galería necesita al menos 2 fotos. Agrega otra.');
  const r = normalizarSitio(s, {}); r.carpeta = sitio.carpeta; return { sitio: r, dicho: dicho.join('. ') };
}
/* Fotos que sube la persona: solo imágenes de verdad (se miran los primeros bytes, no lo que diga el nombre) */
export function tipoDeImagen(b64) {
  if (typeof b64 !== 'string' || !/^[A-Za-z0-9+/]+=*$/.test(b64)) return '';
  let t; try { t = atob(b64.slice(0, 24)); } catch (e) { return ''; } return t.startsWith('\xff\xd8\xff') ? 'image/jpeg' : t.startsWith('\x89PNG') ? 'image/png' : t.startsWith('RIFF') && t.slice(8, 12) === 'WEBP' ? 'image/webp' : '';
}
