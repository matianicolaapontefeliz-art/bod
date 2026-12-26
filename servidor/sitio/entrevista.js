/* Entrevista corta y autorrevisión del taller de páginas.
   La IA lee lo que escribió la persona y llena una ficha; el programa comprueba que cada dato salga DE VERDAD de sus palabras.
   Nada de lo que está aquí toca la red ni la base: quien llama pasa «llamar» (la mente). */
import { leerJson } from './taller.js';

const plano = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const corto = (v, n) => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\s+/g, ' ').trim().slice(0, n) : '');
const lista = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []);
const VACIAS = new Set('para con los las del una uno que por sus nuestro nuestra desde hasta calle numero'.split(' '));
const palabras = t => plano(t).split(/[^a-z0-9ñ]+/).filter(w => w.length > 2 && !VACIAS.has(w));
/* Números de un texto: «RD$1,500» y «1.500» son 1500; «2 mil» y «2k» son 2000 */
export const numeros = t => {
  const s = new Set();
  for (const m of plano(t).matchAll(/(\d+(?:[.,]\d{3})+|\d+)(?:[.,](\d{1,2})(?!\d))?\s*(mil|k)?\b/g)) { const n = +m[1].replace(/[.,]/g, ''); s.add(m[3] ? n * 1000 : n); if (m[3] && m[2]) s.add(Math.round(+(m[1] + '.' + m[2]) * 1000)); }
  return s;
};
export const conApoyo = (dato, dicho) => { const n = numeros(dato), d = numeros(dicho); return [...n].every(x => d.has(x)); };
const telefonoDicho = (t, dicho) => { const d = String(t || '').replace(/\D/g, ''); return d.length >= 7 && String(dicho).replace(/\D/g, '').includes(d.slice(-10)); };
const mitadDicha = (t, dicho) => { const w = palabras(t); if (!w.length) return false; const d = new Set(palabras(dicho)); return w.filter(x => d.has(x)).length >= w.length / 2; };

export const FICHA_VACIA = { negocio: '', tipo: '', ofrece: [], ciudad: '', direccion: '', whatsapp: '', redes: [], horario: '', colores: '', objetivo: '' };
export function mensajesFicha({ dicho, notas = [] }) {
  return [{ role: 'system', content: `Llenas una ficha con lo que una persona dijo de su negocio para hacerle una página web. Responde SOLO este JSON:
{"negocio":"nombre propio del negocio","tipo":"barbería, restaurante…","ofrece":[{"nombre":"","precio":""}],"ciudad":"","direccion":"","whatsapp":"","redes":["@usuario o enlace"],"horario":"","colores":"","objetivo":"vender|citas|mensajes"}
Copia los datos tal como los dijo. Lo que NO dijo va vacío ("" o []): no lo adivines ni lo completes. "negocio" solo si dijo un nombre propio («mi barbería» no es un nombre). "objetivo" solo si lo dijo.` },
  { role: 'user', content: 'LO QUE DIJO:\n' + String(dicho).slice(-5000) + (notas.length ? '\n\nDATOS GUARDADOS (úsalos solo si son claramente de este mismo negocio):\n- ' + notas.join('\n- ').slice(0, 1500) : '') }];
}
/* Solo pasa lo que de verdad está en las palabras de la persona */
export function limpiarFicha(j, dicho) {
  const o = j && typeof j === 'object' ? j : {}, f = structuredClone(FICHA_VACIA), d = plano(dicho);
  const negocio = corto(o.negocio, 60); if (negocio && d.includes(plano(negocio))) f.negocio = negocio;
  f.tipo = corto(o.tipo, 60);
  f.ofrece = lista(o.ofrece, 24).map(x => (typeof x === 'string' ? { nombre: corto(x, 70), precio: '' } : { nombre: corto(x && x.nombre, 70), precio: corto(x && x.precio, 30) })).filter(x => x.nombre && mitadDicha(x.nombre, dicho)).map(x => ({ ...x, precio: numeros(x.precio).size && conApoyo(x.precio, dicho) ? x.precio : '' }));
  for (const k of ['ciudad', 'direccion', 'colores']) { const v = corto(o[k], 160); if (v && mitadDicha(v, dicho) && conApoyo(v, dicho)) f[k] = v; }
  const h = corto(o.horario, 160); if (h && conApoyo(h, dicho) && (numeros(h).size || mitadDicha(h, dicho))) f.horario = h;
  if (telefonoDicho(o.whatsapp, dicho)) f.whatsapp = corto(o.whatsapp, 25);
  f.redes = lista(o.redes, 5).map(x => corto(x, 120)).filter(x => x && d.includes(plano(x).replace(/^@/, '')));
  if (['vender', 'citas', 'mensajes'].includes(o.objetivo)) f.objetivo = o.objetivo;
  return f;
}
export async function leerFicha({ dicho, notas = [], llamar }) {
  const r = await llamar(mensajesFicha({ dicho, notas }), { max: 1500, tarea: 'general', mente: 'groq' });
  const j = leerJson(r.texto); if (!j) throw new Error('no pude leer la ficha');
  return limpiarFicha(j, dicho + '\n' + notas.join('\n'));
}

/* ---------- La entrevista: una sola pregunta, y solo de lo que falta ---------- */
const PREGUNTAS = [
  ['negocio', f => !f.negocio, '¿Cómo se llama el negocio?', true],
  ['tipo', f => !f.tipo, '¿Qué tipo de negocio es?', true],
  ['ofrece', f => !f.ofrece.length, '¿Qué servicios o productos ofreces, y a qué precio?', true],
  ['precios', f => f.ofrece.length > 0 && !f.ofrece.some(x => x.precio), '¿Cuánto cuesta cada cosa?', true],
  ['ciudad', f => !f.ciudad && !f.direccion, '¿En qué ciudad o dirección estás?', true],
  ['whatsapp', f => !f.whatsapp, '¿Cuál es tu WhatsApp?', true],
  ['horario', f => !f.horario, '¿Qué días y horas abres?', true],
  ['objetivo', f => !f.objetivo, '¿Qué quieres lograr: vender, recibir citas o recibir mensajes?', false],
  ['redes', f => !f.redes.length, '¿Tienes Instagram, Facebook u otra red?', false],
  ['colores', f => !f.colores, '¿Qué colores te gustan? Si no, los elijo yo.', false],
];
export const faltantes = f => PREGUNTAS.filter(([, falta]) => falta(f)).map(([id, , texto, importante]) => ({ id, texto, importante }));
export function preguntaDe(f) {
  const faltan = faltantes(f); if (!faltan.some(x => x.importante)) return '';
  return (f.negocio ? 'Ya tengo lo de **' + f.negocio + '**. ' : '¡Claro! ') + 'Para que la página lleve tus datos reales me falta esto:\n\n' + faltan.map((x, i) => (i + 1) + '. ' + x.texto).join('\n')
    + '\n\nContéstame lo que sepas en un solo mensaje. Lo que no tengas lo dejo marcado como pendiente. Si quieres que empiece ya, escribe «hazla así».';
}
export const quiereYa = t => /^(si|dale|ok|okay|claro|va|listo|haz(la|lo)?( ya| asi| de una vez)?|hazla asi mismo|asi( mismo| esta bien)?|empieza( ya)?|sigue|no( lo)? (se|tengo)( mas| nada mas)?|eso es todo|nada mas)[.! ]*$/.test(plano(t).trim());
export const cancela = t => /^(no|nah|cancela(r|lo|la)?|olvida(lo|la)?|dejal[oa]|despues|luego|ya no)[.! ]*$/.test(plano(t).trim());

/* La ficha escrita para el que diseña: qué usar y qué quedó pendiente */
export function fichaEnTexto(f) {
  const l = [['Negocio', f.negocio], ['Tipo', f.tipo], ['Ofrece', f.ofrece.map(x => x.nombre + (x.precio ? ' (' + x.precio + ')' : '')).join('; ')], ['Ciudad', f.ciudad], ['Dirección', f.direccion], ['WhatsApp', f.whatsapp], ['Redes', f.redes.join(', ')], ['Horario', f.horario], ['Colores', f.colores],
    ['Objetivo', { vender: 'vender (carrito y pedidos por WhatsApp)', citas: 'recibir citas (formulario con fecha y hora)', mensajes: 'recibir mensajes por WhatsApp' }[f.objetivo]]].filter(x => x[1]).map(x => x[0] + ': ' + x[1]);
  const p = faltantes(f).filter(x => x.id !== 'colores' && x.id !== 'objetivo').map(x => x.id);
  return 'FICHA DEL NEGOCIO (datos reales, úsalos todos):\n- ' + l.join('\n- ') + (p.length ? '\nNO LO DIJO (déjalo vacío, no lo inventes): ' + p.join(', ') : '');
}

/* ---------- Autorrevisión: lo que no salió de la persona, no sale en la página ---------- */
const PRECIO_PENDIENTE = 'Precio pendiente';
const AFIRMA = /\b\d|\b(premi|galardon|certificad|lider|numero uno|los mejores|decadas|miles de|cientos de|garantiza|gratis|descuento|envio)/;
const apoyada = (frase, dicho) => { const p = plano(frase); if (!AFIRMA.test(p)) return true; if (!conApoyo(frase, dicho)) return false; const m = [...p.matchAll(/\b(premi|galardon|certificad|lider|numero uno|los mejores|decadas|miles de|cientos de|garantiza|gratis|descuento|envio)/g)].map(x => x[1]); return m.every(x => plano(dicho).includes(x)); };
const soloApoyadas = (t, dicho) => String(t || '').split(/(?<=[.!?…])\s+/).filter(x => apoyada(x, dicho)).join(' ').trim();

export function revisarSitio(sitio, { dicho = '', ficha = FICHA_VACIA } = {}) {
  const s = structuredClone(sitio), hechos = new Set(), quita = q => hechos.add(q);
  if (!s.numeroEjemplo && !telefonoDicho(s.whatsapp, dicho)) { s.whatsapp = '18095550100'; s.numeroEjemplo = true; quita('un teléfono que no me diste'); }
  if (s.direccion && !(conApoyo(s.direccion, dicho) && mitadDicha(s.direccion, dicho))) { s.direccion = ''; quita('una dirección que no me diste'); }
  if (!s.direccion) s.direccion = ficha.direccion || ficha.ciudad || '';
  const h = s.horarios.length; s.horarios = s.horarios.filter(x => conApoyo(x.dias + ' ' + x.horas.replace(/:00/g, ''), dicho.replace(/:00/g, ''))); if (s.horarios.length < h) quita('un horario que no me diste');
  s.redes = (ficha.redes || []).slice(0, 5);
  const limpiar = (o, k) => { if (!o[k]) return; const n = soloApoyadas(o[k], dicho); if (n !== o[k]) { o[k] = n; quita('frases con datos que no me diste'); } };
  const precio = o => { if (numeros(o.precio).size && !conApoyo(o.precio, dicho)) { o.precio = ''; quita('precios que no me diste'); } if (!o.precio) o.precio = PRECIO_PENDIENTE; };
  limpiar(s, 'lema'); limpiar(s, 'descripcion');
  s.secciones = s.secciones.filter(x => {
    if (x.tipo !== 'testimonios') return true;
    x.items = x.items.filter(i => plano(dicho).includes(plano(i.texto).slice(0, 40))); x.ejemplo = false;
    if (!x.items.length) quita('opiniones inventadas'); return x.items.length > 0;
  });
  for (const x of s.secciones) {
    limpiar(x, 'texto'); if (!apoyada(x.titulo, dicho)) { x.titulo = x.tipo === 'portada' ? s.negocio : x.nav || ''; quita('frases con datos que no me diste'); }
    if (x.datos) { const n = x.datos.length; x.datos = x.datos.filter(d => apoyada(d, dicho)); if (x.datos.length < n) quita('frases con datos que no me diste'); }
    if (x.cifras) { const n = x.cifras.length; x.cifras = x.cifras.filter(c => conApoyo(c.numero, dicho) && numeros(c.numero).size); if (x.cifras.length < n) quita('cifras inventadas'); }
    for (const k of ['parrafos', 'puntos']) if (x[k]) x[k] = x[k].map(p => { const n = soloApoyadas(p, dicho); if (n !== p) quita('frases con datos que no me diste'); return n; }).filter(Boolean);
    if (x.tipo === 'catalogo') for (const i of x.items) { precio(i); limpiar(i, 'texto'); if (i.etiqueta && !mitadDicha(i.etiqueta, dicho)) i.etiqueta = ''; }
    if (x.tipo === 'planes') for (const p of x.planes) precio(p);
    if (x.tipo === 'preguntas') { const n = x.items.length; x.items = x.items.filter(i => apoyada(i.r, dicho)); if (x.items.length < n) quita('respuestas con datos que no me diste'); }
  }
  s.secciones = s.secciones.filter(x => x.tipo !== 'preguntas' || x.items.length >= 2);
  s.menu = (s.menu || []).filter(m => s.secciones.some(x => x.id === m.id));
  /* Todo lo que la persona vende tiene que estar */
  const cat = s.secciones.find(x => x.tipo === 'catalogo');
  if (cat) for (const o of ficha.ofrece) {
    const ya = s.secciones.filter(x => x.tipo === 'catalogo').flatMap(x => x.items).find(i => plano(i.nombre).includes(plano(o.nombre)) || plano(o.nombre).includes(plano(i.nombre)));
    if (ya) { if (o.precio && ya.precio === PRECIO_PENDIENTE) ya.precio = enPesos(o.precio); } else if (cat.items.length < 24) { cat.items.push({ nombre: o.nombre, texto: '', precio: o.precio ? enPesos(o.precio) : PRECIO_PENDIENTE, foto: '', icono: '', categoria: '', etiqueta: '' }); quita('servicios que faltaban (los agregué)'); }
  }
  return { sitio: s, hechos: [...hechos] };
}
const enPesos = p => { const n = [...numeros(p)][0]; return /\$|usd|dolar/i.test(p) && !/rd/i.test(p) ? p : n ? 'RD$' + n.toLocaleString('en-US') : p; };

/* Fallos de contenido que se le devuelven a la IA una vez para que los corrija */
export function fallosDeContenido(s) {
  const f = [], textos = s.secciones.flatMap(x => [x.titulo, x.texto, ...(x.parrafos || []), ...(x.items || []).map(i => i.texto || i.r)]).filter(Boolean), todo = plano(textos.join(' '));
  if (s.secciones.length < 5) f.push('Tiene solo ' + s.secciones.length + ' secciones: agrega las que le convengan a este negocio (nosotros, pasos, preguntas, ubicación).');
  const cliche = todo.match(/bienvenid[oa]s? a|soluciones innovadoras|calidad y excelencia|lorem ipsum|tu mejor opcion|pasion por/); if (cliche) f.push('Usa la frase gastada «' + cliche[0] + '»: cámbiala por algo concreto del negocio.');
  if (!s.secciones[0].texto) f.push('A la portada le falta una frase que diga qué ofrece y dónde.');
  const vistos = new Set(); for (const t of textos.filter(x => x.length > 40)) { if (vistos.has(t)) { f.push('Hay textos repetidos: escribe uno distinto para cada parte.'); break; } vistos.add(t); }
  return f;
}
export function pendientes(s, ficha = FICHA_VACIA) {
  const a = [], items = s.secciones.flatMap(x => x.items || x.planes || []);
  if (s.numeroEjemplo) a.push('tu **WhatsApp**');
  if (items.some(i => i.precio === PRECIO_PENDIENTE)) a.push('los **precios**');
  if (!ficha.direccion && !(s.direccion && /\d|calle|av/i.test(s.direccion))) a.push('tu **dirección**');
  if (!s.horarios.length) a.push('tu **horario**');
  if (!(s.redes || []).length) a.push('tus **redes**, si tienes');
  return a;
}
