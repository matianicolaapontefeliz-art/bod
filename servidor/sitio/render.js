/* Convierte el plan de un sitio (JSON que escribe XIOM.IA) en los archivos de la página.
   El HTML sale de plantillas probadas: menú, enlaces, formulario y colores siempre quedan bien,
   escriba lo que escriba el modelo. Todo lo que viene del modelo se valida y se escapa. */
import { ESTILOS, estiloDe, icono, KIT_CSS, KIT_JS } from './kit.js';

export const MARCA_PROPIA = '/* === toque propio de este sitio === */';
/* Fondos decorativos discretos para la portada y la llamada (usan los colores del sitio) */
const FONDOS = {
  puntos: 'background-image:radial-gradient(color-mix(in srgb,var(--texto) 11%,transparent) 1px,transparent 1.6px);background-size:22px 22px',
  lineas: 'background-image:repeating-linear-gradient(135deg,color-mix(in srgb,var(--texto) 5%,transparent) 0 1px,transparent 1px 14px)',
  cuadros: 'background-image:linear-gradient(color-mix(in srgb,var(--texto) 6%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--texto) 6%,transparent) 1px,transparent 1px);background-size:3.25rem 3.25rem',
  ondas: 'background-image:repeating-radial-gradient(circle at 50% 135%,transparent 0 52px,color-mix(in srgb,var(--primario) 10%,transparent) 52px 53px)',
  brillo: 'background-image:radial-gradient(70% 60% at 92% 0%,color-mix(in srgb,var(--primario) 18%,transparent),transparent 70%),radial-gradient(55% 55% at 0% 100%,color-mix(in srgb,var(--acento) 13%,transparent),transparent 70%)',
};
export const PATRONES = ['ninguno', ...Object.keys(FONDOS)];
const sinAcentos = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const txt = (v, max = 400) => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const lista = (v, max = 20) => (Array.isArray(v) ? v.slice(0, max) : []);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const idDe = (v, reserva) => sinAcentos(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || reserva;

/* ---------- Colores: lo que proponga el modelo se ajusta hasta que se lea ---------- */
export function rgb(c) {
  let h = String(c || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(x => x + x).join('');
  return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) : null;
}
export const hex = v => '#' + v.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
export const mezcla = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
export function luz(c) { const v = rgb(c).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
export function contraste(a, b) { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
/* Acerca el color a blanco o negro, lo justo para llegar al contraste pedido sobre TODOS los fondos */
export function legible(color, fondos, min = 4.5) {
  const ok = c => fondos.every(f => contraste(c, f) >= min);
  if (ok(color)) return color;
  const hacia = fondos.reduce((n, f) => n + luz(f), 0) / fondos.length < 0.18 ? '#ffffff' : '#000000';
  for (let t = 0.05; t <= 1.0001; t += 0.05) { const c = mezcla(color, hacia, t); if (ok(c)) return c; }
  return hacia;
}
const sobre = color => (contraste(color, '#ffffff') >= contraste(color, '#15120f') ? '#ffffff' : '#15120f');

export function paleta(colores, estilo) {
  const base = estiloDe(estilo).colores, c = obj(colores);
  const col = k => (rgb(c[k]) ? hex(rgb(c[k])) : base[k]);
  let fondo = col('fondo'), texto = col('texto'), primario = col('primario'), acento = col('acento');
  const oscuroTema = luz(fondo) < 0.18;
  if (oscuroTema && luz(fondo) > 0.05) fondo = mezcla(fondo, '#000000', 0.45);
  /* Fondos en los dos extremos: los intermedios (grises o colores fuertes) no dejan leer el texto */
  if (!oscuroTema && luz(fondo) < 0.72) fondo = mezcla(fondo, '#ffffff', 0.85);
  const superficie = mezcla(fondo, '#ffffff', oscuroTema ? 0.06 : 0.7);
  texto = legible(texto, [fondo, superficie], 9);
  /* El botón necesita texto legible encima: si el primario es intermedio, se oscurece o aclara */
  if (contraste(primario, sobre(primario)) < 4.5) primario = legible(primario, [sobre(primario)], 4.6);
  if (contraste(primario, fondo) < 1.6) primario = legible(primario, [fondo], 2.6);
  if (contraste(acento, sobre(acento)) < 4.5) acento = legible(acento, [sobre(acento)], 4.6);
  const fondoSuave = oscuroTema ? mezcla(fondo, '#ffffff', 0.035) : mezcla(fondo, primario, 0.055);
  let oscuro = oscuroTema ? mezcla(fondo, '#000000', 0.4) : mezcla(texto, primario, 0.14);
  if (luz(oscuro) > 0.05) oscuro = mezcla(oscuro, '#000000', 0.45);
  const sobreOscuro = legible(oscuroTema ? texto : mezcla(fondo, '#ffffff', 0.4), [oscuro], 9);
  return {
    fondo, superficie, texto, primario, acento, 'fondo-suave': fondoSuave, oscuro, 'sobre-oscuro': sobreOscuro,
    'sobre-primario': sobre(primario), 'sobre-acento': sobre(acento),
    'tinta-primario': legible(primario, [fondo, superficie, fondoSuave], 4.6),
    'tinta-oscura': legible(primario, [oscuro, mezcla(oscuro, sobreOscuro, 0.07)], 4.6),
    oscuroTema,
  };
}

/* ---------- Plan → sitio ordenado y completo ---------- */
const TIPOS = {
  portada: 'portada', hero: 'portada', inicio: 'portada', banner: 'portada',
  catalogo: 'catalogo', menu: 'catalogo', productos: 'catalogo', servicios: 'catalogo', platos: 'catalogo', tienda: 'catalogo', clases: 'catalogo', proyectos: 'catalogo', habitaciones: 'catalogo', tours: 'catalogo', destinos: 'catalogo', beneficios: 'catalogo', caracteristicas: 'catalogo',
  nosotros: 'nosotros', sobre: 'nosotros', 'sobre-nosotros': 'nosotros', about: 'nosotros', historia: 'nosotros', equipo: 'nosotros',
  pasos: 'pasos', proceso: 'pasos', 'como-funciona': 'pasos', steps: 'pasos',
  galeria: 'galeria', gallery: 'galeria', fotos: 'galeria', portafolio: 'galeria',
  testimonios: 'testimonios', testimonials: 'testimonios', opiniones: 'testimonios', resenas: 'testimonios',
  preguntas: 'preguntas', faq: 'preguntas', 'preguntas-frecuentes': 'preguntas',
  planes: 'planes', precios: 'planes', pricing: 'planes', paquetes: 'planes',
  ubicacion: 'ubicacion', horario: 'ubicacion', horarios: 'ubicacion', location: 'ubicacion', mapa: 'ubicacion', visitanos: 'ubicacion',
  llamada: 'llamada', cta: 'llamada', oferta: 'llamada',
  contacto: 'contacto', contact: 'contacto', reserva: 'contacto', reservas: 'contacto', formulario: 'contacto', pedido: 'contacto', cita: 'contacto',
  libre: 'libre', custom: 'libre',
};
export const tipoDe = t => TIPOS[idDe(t, '')] || 'libre';
const NAV = { catalogo: 'Servicios', nosotros: 'Nosotros', pasos: 'Cómo funciona', galeria: 'Galería', testimonios: 'Opiniones', preguntas: 'Preguntas', planes: 'Precios', ubicacion: 'Ubicación', contacto: 'Contacto' };
/* Nombre del catálogo en el menú según lo que es: menú de comida, productos, viajes… */
const NAV_CATALOGO = [[/menu|carta|plato/, 'Menú'], [/producto|tienda/, 'Productos'], [/viaje|tour|excursion/, 'Viajes'], [/habitacion/, 'Habitaciones'], [/clase|curso/, 'Cursos'], [/servicio|tratamiento/, 'Servicios']];
const PRIORIDAD = { catalogo: 1, planes: 2, galeria: 3, nosotros: 4, contacto: 5, ubicacion: 6, preguntas: 7, testimonios: 8, pasos: 9, libre: 10, llamada: 99, portada: 99 };

/* Teléfono de RD (o internacional) para wa.me: solo números, con el 1 delante si es de aquí */
export function paraWhatsapp(n) {
  const d = String(n || '').replace(/\D/g, '');
  if (/^(809|829|849)\d{7}$/.test(d)) return '1' + d;
  return d.length >= 11 && d.length <= 15 ? d : '';
}
export const telefonoBonito = w => { const m = String(w).match(/^1?(809|829|849)(\d{3})(\d{4})$/); return m ? m[1] + '-' + m[2] + '-' + m[3] : '+' + w; };
export const NUMERO_EJEMPLO = '18095550100';

function normalizarSeccion(s, i) {
  const o = obj(s), tipo = tipoDe(o.tipo || o.id);
  const id = idDe(o.id || (tipo === 'catalogo' ? o.nav || o.titulo : tipo), tipo + '-' + i);
  const base = { id, tipo, titulo: txt(o.titulo, 140), texto: txt(o.texto || o.subtitulo || o.descripcion, 500), nav: o.nav === false ? false : txt(o.nav, 22), tono: ['claro', 'suave', 'oscuro', 'color'].includes(o.tono) ? o.tono : '' };
  const boton = b => { if (typeof b === 'string') return b.trim() ? { texto: txt(b, 30), enlace: '' } : null; const x = obj(b); return txt(x.texto, 30) ? { texto: txt(x.texto, 30), enlace: txt(x.enlace || x.ir, 60) } : null; };
  const frases = (v, n, max) => lista(v, n).map(x => txt(typeof x === 'string' ? x : obj(x).texto, max)).filter(Boolean);
  const items = o.items || o.elementos || o.productos || o.servicios || o.platos;
  if (tipo === 'catalogo' && base.nav === '') base.nav = (NAV_CATALOGO.find(([re]) => re.test(idDe(o.tipo, '') + ' ' + idDe(o.id, ''))) || [])[1] || '';
  if (tipo === 'portada') Object.assign(base, { variante: ['foto', 'dividida', 'centrada'].includes(o.variante) ? o.variante : '', boton: boton(o.boton), boton2: boton(o.boton2 || o.botonSecundario), foto: txt(o.foto, 30), datos: frases(o.datos, 4, 60) });
  else if (tipo === 'catalogo') Object.assign(base, {
    variante: ['tarjetas', 'carta', 'filas', 'lista'].includes(o.variante) ? o.variante : '', carrito: o.carrito === true,
    items: lista(items, 24).map(x => { const y = obj(x); return { nombre: txt(y.nombre || y.titulo, 70), texto: txt(y.texto || y.descripcion, 260), precio: typeof y.precio === 'number' ? 'RD$' + y.precio.toLocaleString('en-US') : txt(y.precio, 30), foto: txt(y.foto, 30), icono: txt(y.icono, 20), categoria: txt(y.categoria, 30), etiqueta: txt(y.etiqueta, 24) }; }).filter(x => x.nombre),
  });
  else if (tipo === 'nosotros') Object.assign(base, { parrafos: frases(o.parrafos || (o.texto ? [o.texto] : []), 4, 600), puntos: frases(o.puntos, 6, 140), foto: txt(o.foto, 30), cifras: lista(o.cifras, 4).map(x => ({ numero: txt(obj(x).numero ?? obj(x).valor, 14), texto: txt(obj(x).texto, 50) })).filter(x => x.numero && x.texto) });
  else if (tipo === 'pasos') Object.assign(base, { items: lista(items || o.pasos, 5).map(x => ({ titulo: txt(obj(x).titulo || obj(x).nombre, 60), texto: txt(obj(x).texto, 220) })).filter(x => x.titulo) });
  else if (tipo === 'galeria') Object.assign(base, { fotos: lista(o.fotos || items, 10).map(x => txt(typeof x === 'string' ? x : obj(x).foto || obj(x).id, 30)).filter(Boolean) });
  else if (tipo === 'testimonios') Object.assign(base, { ejemplo: o.ejemplo !== false, items: lista(items || o.testimonios, 6).map(x => ({ texto: txt(obj(x).texto || obj(x).opinion, 400), nombre: txt(obj(x).nombre, 50), detalle: txt(obj(x).detalle || obj(x).cargo, 60) })).filter(x => x.texto && x.nombre) });
  else if (tipo === 'preguntas') Object.assign(base, { items: lista(items || o.preguntas, 10).map(x => ({ p: txt(obj(x).p || obj(x).pregunta, 160), r: txt(obj(x).r || obj(x).respuesta, 700) })).filter(x => x.p && x.r) });
  else if (tipo === 'planes') Object.assign(base, { planes: lista(o.planes || items, 4).map(x => { const y = obj(x); return { nombre: txt(y.nombre, 50), precio: typeof y.precio === 'number' ? 'RD$' + y.precio.toLocaleString('en-US') : txt(y.precio, 24), periodo: txt(y.periodo, 20), incluye: frases(y.incluye || y.beneficios, 8, 90), destacado: y.destacado === true, boton: txt(y.boton, 30) }; }).filter(x => x.nombre) });
  else if (tipo === 'llamada') Object.assign(base, { boton: boton(o.boton) });
  else if (tipo === 'contacto') {
    const TIPO_CAMPO = { texto: 'text', text: 'text', telefono: 'tel', tel: 'tel', correo: 'email', email: 'email', fecha: 'date', date: 'date', hora: 'time', time: 'time', numero: 'number', number: 'number', largo: 'textarea', textarea: 'textarea', mensaje: 'textarea', lista: 'select', select: 'select', opciones: 'select' };
    Object.assign(base, {
      boton: txt(typeof o.boton === 'string' ? o.boton : obj(o.boton).texto, 34), asunto: txt(o.asunto, 80),
      campos: lista(o.campos, 8).map(x => { const y = typeof x === 'string' ? { nombre: x } : obj(x); const nombre = txt(y.nombre || y.etiqueta, 40); let t = TIPO_CAMPO[sinAcentos(y.tipo).toLowerCase()] || (/telefono|celular|whatsapp/i.test(sinAcentos(nombre)) ? 'tel' : /correo|email/i.test(nombre) ? 'email' : /fecha|dia\b/i.test(sinAcentos(nombre)) ? 'date' : /hora\b/i.test(nombre) ? 'time' : /mensaje|detalle|nota|comentario/i.test(nombre) ? 'textarea' : 'text'); const opciones = frases(y.opciones, 12, 60); if (t === 'select' && !opciones.length) t = 'text'; if (opciones.length) t = 'select'; return { nombre, tipo: t, opciones, requerido: y.requerido === true || /^nombre/i.test(nombre) }; }).filter(x => x.nombre),
    });
  } else if (tipo === 'libre') base.html = typeof o.html === 'string' ? o.html.slice(0, 20000) : '';
  return base;
}

/* Si una sección quedó vacía (el modelo la nombró pero no la llenó), no se muestra */
const tieneAlgo = s => ({
  portada: () => true, catalogo: () => s.items.length, nosotros: () => s.parrafos.length || s.texto, pasos: () => s.items.length >= 2,
  galeria: () => s.fotos.length >= 2, testimonios: () => s.items.length, preguntas: () => s.items.length, planes: () => s.planes.length,
  ubicacion: () => true, llamada: () => s.titulo, contacto: () => true, libre: () => s.html || s.texto,
}[s.tipo] || (() => true))();

export function normalizarSitio(plan, opciones = {}) {
  const p = obj(plan);
  const negocio = txt(p.negocio || p.nombre, 60) || 'Mi negocio';
  let estilo = idDe(p.estilo, '');
  if (!ESTILOS[estilo]) { const n = sinAcentos((opciones.pedido || '') + ' ' + negocio).toLowerCase(); estilo = Object.keys(ESTILOS).find(k => ESTILOS[k].para.split(', ').some(w => n.includes(sinAcentos(w).replace(/s$/, '')))) || 'limpio'; }
  const s = {
    negocio, lema: txt(p.lema || p.slogan, 120), descripcion: txt(p.descripcion, 180), estilo,
    colores: obj(p.colores), direccion: txt(p.direccion, 160), redes: lista(p.redes, 5).map(x => txt(x, 120)).filter(Boolean), fotosUrl: Object.fromEntries(Object.entries(obj(p.fotosUrl)).filter(([, u]) => /^https:\/\/(images\.unsplash\.com|cdn\.stocksnap\.io|asistente-bod\.whatsapp-servidor\.workers\.dev\/(app\/fotos|sitio\/foto))\/[\w?=&.%/-]+$/.test(u))),
    horarios: lista(p.horarios, 7).map(h => ({ dias: txt(obj(h).dias || obj(h).dia, 40), horas: txt(obj(h).horas || obj(h).hora, 60) })).filter(h => h.dias && h.horas),
    carpeta: String(p.carpeta || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 60), marca: typeof p.marca === 'string' ? p.marca.slice(0, 20000) : '', sinFotos: p.sinFotos === true,
    patron: FONDOS[idDe(p.patron, '')] ? idDe(p.patron, '') : 'ninguno', extraJs: typeof p.extraJs === 'string' ? p.extraJs.slice(0, 20000) : '',
  };
  /* El número: primero el que haya en el pedido del usuario, luego el del plan, y si no hay, uno de ejemplo */
  const delPedido = (String(opciones.pedido || '').match(/(?:\+?1[\s.-]?)?\(?8[024]9\)?[\s.-]?\d{3}[\s.-]?\d{4}/) || [])[0];
  s.whatsapp = paraWhatsapp(delPedido) || paraWhatsapp(p.whatsapp) || NUMERO_EJEMPLO;
  s.numeroEjemplo = s.whatsapp === NUMERO_EJEMPLO;
  const accion = obj(p.accion);
  s.accion = { texto: txt(typeof p.accion === 'string' ? p.accion : accion.texto, 24) || 'Escríbenos', ir: txt(accion.ir, 30) };

  let secciones = lista(p.secciones, 14).map(normalizarSeccion).filter(tieneAlgo);
  let portada = secciones.find(x => x.tipo === 'portada');
  if (!portada) portada = normalizarSeccion({ tipo: 'portada', titulo: s.lema || s.negocio, texto: s.descripcion }, 0);
  portada.id = 'inicio';
  if (!portada.titulo) portada.titulo = s.lema || s.negocio;
  secciones = [portada, ...secciones.filter(x => x.tipo !== 'portada')];
  let contacto = secciones.find(x => x.tipo === 'contacto');
  if (!contacto) { contacto = normalizarSeccion({ tipo: 'contacto', id: 'contacto', titulo: 'Hablemos', texto: 'Escríbenos y te respondemos por WhatsApp.' }, 99); secciones.push(contacto); }
  if (!contacto.campos.length) contacto.campos = [{ nombre: 'Nombre', tipo: 'text', opciones: [], requerido: true }, { nombre: 'Teléfono', tipo: 'tel', opciones: [], requerido: false }, { nombre: 'Mensaje', tipo: 'textarea', opciones: [], requerido: true }];
  if (!contacto.titulo) contacto.titulo = 'Hablemos';
  /* ids únicos (las plantillas usan «navegacion» y «contenido» para sí mismas) */
  const usados = new Set(['navegacion', 'contenido']);
  for (const x of secciones) { let id = x.id, n = 2; while (usados.has(id)) id = x.id + '-' + n++; x.id = id; usados.add(id); if (!x.titulo && x.tipo !== 'portada') x.titulo = x.nav || NAV[x.tipo] || ''; }
  if (!portada.variante) portada.variante = portada.foto ? (['elegante', 'calido', 'limpio', 'alegre'].includes(estilo) ? 'dividida' : 'foto') : 'centrada';
  s.secciones = secciones;

  /* Fotos: las que el plan describe, más las que las secciones nombran sin describir. Máximo 6 */
  const desc = new Map();
  for (const f of lista(p.fotos, 12)) { const o = obj(f), id = idDe(o.id, ''); if (id) desc.set(id, { id, que: txt(o.que || o.prompt || o.descripcion, 300), alt: txt(o.alt, 120) }); }
  const usadas = [];
  const usar = (ref, pista) => {
    if (!ref || s.sinFotos) return '';
    const id = idDe(String(ref).replace(/^(img\/|foto:)/, '').replace(/\.(jpe?g|png|svg|webp)$/i, ''), ''); if (!id) return '';
    if (!usadas.includes(id)) { if (usadas.length >= 6) return usadas[usadas.length - 1]; usadas.push(id); if (!desc.has(id)) desc.set(id, { id, que: '', alt: '', pista }); }
    return id;
  };
  if (!s.sinFotos && (portada.variante === 'foto' || portada.variante === 'dividida') && !portada.foto) portada.foto = 'portada';
  for (const x of secciones) {
    if (x.tipo === 'portada') x.foto = x.variante === 'centrada' && !x.foto ? '' : usar(x.foto, x.titulo);
    else if (x.tipo === 'nosotros') x.foto = usar(x.foto, x.titulo);
    else if (x.tipo === 'catalogo') for (const it of x.items) it.foto = usar(it.foto, it.nombre);
    else if (x.tipo === 'galeria') x.fotos = [...new Set(x.fotos.map((f, i) => usar(f, x.titulo + ' ' + (i + 1))).filter(Boolean))];
  }
  if (s.sinFotos && (portada.variante === 'foto' || portada.variante === 'dividida')) portada.variante = 'centrada';
  s.fotos = usadas.map((id, i) => {
    const d = desc.get(id);
    const que = d.que || (negocio + ' ' + (d.pista || '') + ', small business photography').trim();
    return { id, que, alt: d.alt || d.pista || negocio, formato: portada.foto === id && portada.variante !== 'dividida' ? 'horizontal' : 'cuadrada' };
  });
  /* Menú: máximo 5 enlaces, los más importantes, en el orden de la página */
  const candidatas = secciones.filter(x => x.tipo !== 'portada' && x.tipo !== 'llamada' && (x.nav !== false || x.tipo === 'contacto'));
  for (const x of candidatas) if (!x.nav) x.nav = x.tipo === 'catalogo' ? (x.titulo && x.titulo.length <= 16 ? x.titulo : x.carrito ? 'Productos' : NAV.catalogo) : NAV[x.tipo] || txt(x.titulo, 18);
  const elegidas = [...candidatas].sort((a, b) => PRIORIDAD[a.tipo] - PRIORIDAD[b.tipo]).slice(0, 5);
  s.menu = secciones.filter(x => elegidas.includes(x)).map(x => ({ id: x.id, texto: x.nav }));
  s.contactoId = contacto.id;
  /* Tonos: se alternan para separar las secciones; la llamada va en color y las opiniones pueden ir en oscuro */
  let anterior = portada.variante === 'centrada' ? 'suave' : portada.variante === 'foto' ? 'foto' : 'claro', turno = 0;
  for (const x of secciones.slice(1)) {
    let t = x.tono;
    if (!t) t = x.tipo === 'llamada' ? 'color' : x.tipo === 'testimonios' && anterior !== 'color' && anterior !== 'oscuro' ? 'oscuro' : (turno++ % 2 ? 'suave' : 'claro');
    if (t === anterior && (t === 'claro' || t === 'suave')) t = t === 'claro' ? 'suave' : 'claro';
    x.tono = t; anterior = t;
  }
  return s;
}

/* ---------- HTML ---------- */
const clasesDe = x => 'seccion' + (x.tono && x.tono !== 'claro' ? ' seccion--' + x.tono : '');
const cabeza = (x, centro) => (x.titulo ? '<div class="titulo-seccion' + (centro ? ' titulo-seccion--centro' : '') + '">\n        <h2>' + esc(x.titulo) + '</h2>' + (x.texto ? '\n        <p>' + esc(x.texto) + '</p>' : '') + '\n      </div>\n      ' : '');
const columnas = n => (n <= 1 ? '' : n === 2 ? ' rejilla--2' : n === 4 || n === 8 ? ' rejilla--4' : ' rejilla--3');
const sinDoble = a => [...new Set(a)];

/* "Lunes a sábado" + "8:00 a. m. – 6:00 p. m." → datos para decir si está abierto ahora */
export function leerHorarios(horarios) {
  const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  const dia = w => DIAS.findIndex(d => d.startsWith(w.slice(0, 3)) && w.length >= 3);
  const out = [];
  for (const h of horarios) {
    const d = sinAcentos(h.dias).toLowerCase(), t = sinAcentos(h.horas).toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ');
    if (/cerrado/.test(t)) continue;
    let dias = [];
    if (/todos los dias|diario|24\/7|toda la semana/.test(d)) dias = [0, 1, 2, 3, 4, 5, 6];
    else {
      const nombres = (d.match(/domingos?|lunes|martes|miercoles|jueves|viernes|sabados?/g) || []).map(w => dia(w));
      const rango = d.match(/(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?\s*(?:a|-|–|al|hasta)\s*(domingo|lunes|martes|miercoles|jueves|viernes|sabado)/);
      if (rango) { let i = dia(rango[1]); const fin = dia(rango[2]); for (let k = 0; k < 7; k++) { dias.push(i); if (i === fin) break; i = (i + 1) % 7; } }
      for (const n of nombres) if (!rango && n >= 0) dias.push(n);
    }
    const horas = [...t.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(a ?m|p ?m)?/g)].map(m => { let hh = +m[1]; const mm = +(m[2] || 0), ap = (m[3] || '').replace(' ', ''); if (ap === 'pm' && hh < 12) hh += 12; if (ap === 'am' && hh === 12) hh = 0; return hh <= 24 && mm < 60 ? hh * 60 + mm : NaN; });
    /* «6 a 2» sin decir mañana o tarde: mejor no afirmar si está abierto */
    if (!/[ap] ?m/.test(t) && horas.every(x => x <= 720)) return [];
    if (!dias.length || horas.length < 2 || horas.some(isNaN)) return [];
    for (let i = 0; i + 1 < horas.length; i += 2) out.push({ d: sinDoble(dias), a: horas[i], c: horas[i + 1] });
  }
  return out;
}

/* HTML escrito por el modelo (secciones «libres»): sin scripts, sin estilos sueltos y sin atributos que ejecuten código */
export function limpiarHtmlLibre(h, reservados = []) {
  return String(h || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?(script|style|iframe|object|embed|link|meta|base|html|head|body|header|footer|main|h1)\b[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src|action|formaction)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2')
    .replace(/\sstyle\s*=\s*("[^"]*"|'[^']*')/gi, '')
    .replace(/\sid\s*=\s*("([^"]*)"|'([^']*)')/gi, (m, v, a, b) => (reservados.includes(a ?? b) ? '' : m))
    .trim();
}

function imagen(s, id, extra = '') {
  const f = s.fotos.find(x => x.id === id); if (!f) return '';
  return '<img src="' + esc(rutaFoto(s, id)) + '" alt="' + esc(f.alt) + '" width="1200" height="800" decoding="async"' + (/loading|fetchpriority/.test(extra) ? '' : ' loading="lazy"') + extra + '>';
}
export const rutaFoto = (s, id) => (s.fotosUrl && s.fotosUrl[id]) || 'img/' + id + (s.fotoSvg && s.fotoSvg.includes(id) ? '.svg' : '.jpg');
const enlaceDe = (s, b, reserva) => {
  const e = String(b && b.enlace || '').trim();
  if (/^https?:\/\//.test(e) || /^(mailto|tel):/.test(e)) return esc(e);
  const id = e.replace(/^#/, '');
  if (id && s.secciones.some(x => x.id === id)) return '#' + id;
  const dicho = sinAcentos(b && b.texto);
  const conCarrito = s.secciones.find(x => x.tipo === 'catalogo' && x.carrito);
  if (conCarrito && /pide|pedir|orden|compra/i.test(dicho)) return '#' + conCarrito.id;
  if (/whatsapp/i.test(dicho) && !/pide|pedir|reserv|cotiz|agend/i.test(dicho)) return 'https://wa.me/' + s.whatsapp;
  if (b && /menu|carta|product|servicio|plan|precio|catalogo|ver\b|galeria|trabajo/i.test(sinAcentos(b.texto))) { const c = s.secciones.find(x => x.tipo === 'catalogo') || s.secciones.find(x => x.tipo === 'planes') || s.secciones.find(x => x.tipo === 'galeria'); if (c) return '#' + c.id; }
  return '#' + (reserva || s.contactoId);
};

function portada(s, x) {
  const botones = [];
  const b1 = x.boton || { texto: s.accion.texto };
  botones.push('<a class="boton" href="' + enlaceDe(s, b1) + '">' + esc(b1.texto) + '</a>');
  const siguiente = s.secciones[1];
  if (x.boton2) botones.push('<a class="boton boton--borde" href="' + enlaceDe(s, x.boton2, siguiente && siguiente.id) + '">' + esc(x.boton2.texto) + '</a>');
  const datos = x.datos.length ? x.datos : s.horarios.length ? [s.horarios[0].dias + ': ' + s.horarios[0].horas] : [];
  const iconoDato = d => { const t = sinAcentos(d).toLowerCase(); const pista = [[/\d\s*(a\.?\s?m|p\.?\s?m|:\d)|horario|abierto|24 horas/, 'reloj'], [/lunes|martes|miercoles|jueves|viernes|sabado|domingo(?! este| oeste| norte)|fin de semana|todos los dias/, 'calendario'], [/envio|delivery|domicilio|recogemos/, 'camion'], [/whatsapp|telefono|\d{3}-\d{4}/, 'whatsapp'], [/parqueo|estacionamiento/, 'auto'], [/calle|\bav\b|avenida|santo domingo|santiago|sector|ensanche|plaza|punta|puerto|zona/, 'ubicacion'], [/gratis|regalo|sin costo/, 'regalo'], [/tarjeta|efectivo|transferencia|pago/, 'tarjeta'], [/seguro|garantia|certificad/, 'escudo'], [/precio|desde rd|cuotas/, 'dinero'], [/anos|desde \d{4}|experiencia/, 'estrella']].find(([re]) => re.test(t)); return pista ? pista[1] : 'chispa'; };
  const contenido = '<h1>' + esc(x.titulo) + '</h1>'
    + (x.texto ? '\n        <p class="portada__texto">' + esc(x.texto) + '</p>' : '')
    + '\n        <div class="acciones">' + botones.join('') + '</div>'
    + (datos.length ? '\n        <ul class="portada__datos">' + datos.map(d => '<li>' + icono(iconoDato(d)) + esc(d) + '</li>').join('') + '</ul>' : '');
  if (x.variante === 'foto' && x.foto) return '<section class="portada portada--foto" id="inicio">\n      ' + imagen(s, x.foto, ' class="portada__fondo" fetchpriority="high"') + '\n      <div class="contenedor portada__contenido">\n        ' + contenido + '\n      </div>\n    </section>';
  if (x.variante === 'dividida' && x.foto) return '<section class="portada portada--dividida" id="inicio">\n      <div class="contenedor portada__rejilla">\n        <div class="portada__contenido">\n        ' + contenido + '\n        </div>\n        <figure class="portada__imagen">' + imagen(s, x.foto, ' fetchpriority="high"') + '</figure>\n      </div>\n    </section>';
  return '<section class="portada portada--centrada' + (x.foto ? ' portada--panoramica' : '') + '" id="inicio">\n      <div class="contenedor portada__contenido">\n        ' + contenido + (x.foto ? '\n        <div class="portada__panoramica">' + imagen(s, x.foto) + '</div>' : '') + '\n      </div>\n    </section>';
}

function itemsCatalogo(s, x) {
  const conFoto = x.items.filter(i => i.foto).length;
  let variante = x.variante || (conFoto >= Math.ceil(x.items.length * 0.6) ? 'tarjetas' : x.items.filter(i => i.precio).length >= x.items.length * 0.6 && x.items.length >= 4 ? 'carta' : 'lista');
  if (variante === 'filas' && (conFoto < x.items.length || x.items.length > 5)) variante = conFoto >= x.items.length ? 'tarjetas' : 'lista';
  const datos = it => (x.carrito ? ' data-producto="' + esc(it.nombre) + '" data-precio="' + esc(it.precio) + '"' : '') + (it.categoria ? ' data-categoria="' + esc(it.categoria) + '"' : '');
  const agregar = it => (x.carrito ? '<button type="button" class="boton boton--chico" data-agregar="' + esc(it.nombre) + '">Agregar</button>' : '');
  const categorias = sinDoble(x.items.map(i => i.categoria).filter(Boolean));
  const filtros = categorias.length >= 2 && categorias.length <= 6 && variante === 'tarjetas' ? '<div class="filtros" data-filtros="' + x.id + '" role="group" aria-label="Filtrar">\n        <button type="button" class="filtro" data-filtro="*" aria-pressed="true">Todo</button>' + categorias.map(c => '<button type="button" class="filtro" data-filtro="' + esc(c) + '" aria-pressed="false">' + esc(c) + '</button>').join('') + '\n      </div>\n      ' : '';
  if (variante === 'carta') {
    const grupos = categorias.length >= 2 ? categorias.map(c => [c, x.items.filter(i => i.categoria === c)]) : [['', x.items]];
    const sueltos = categorias.length >= 2 ? x.items.filter(i => !i.categoria) : [];
    if (sueltos.length) grupos.push(['Más', sueltos]);
    const plato = it => '<li class="carta__plato"' + datos(it) + '><div class="carta__linea"><h4>' + esc(it.nombre) + '</h4>' + (it.precio ? '<span class="carta__puntos" aria-hidden="true"></span><span class="precio">' + esc(it.precio) + '</span>' : '') + '</div>' + (it.texto ? '<p>' + esc(it.texto) + '</p>' : '') + agregar(it) + '</li>';
    return '<div class="carta">' + grupos.map(([c, its]) => '\n        <div class="carta__grupo">' + (c ? '<h3>' + esc(c) + '</h3>' : '') + '<ul>\n          ' + its.map(plato).join('\n          ') + '\n        </ul></div>').join('') + '\n      </div>';
  }
  if (variante === 'filas') return '<div class="filas">' + x.items.map(it => '\n        <article class="fila"' + datos(it) + '>\n          <figure class="fila__foto">' + imagen(s, it.foto, ' loading="lazy"') + '</figure>\n          <div class="fila__texto"><h3>' + esc(it.nombre) + '</h3>' + (it.texto ? '<p>' + esc(it.texto) + '</p>' : '') + (it.etiqueta ? '<span class="etiqueta">' + esc(it.etiqueta) + '</span>' : '') + (it.precio ? '<span class="precio">' + esc(it.precio) + '</span>' : '') + (x.carrito ? agregar(it) : '<a class="boton boton--borde boton--chico" href="#' + s.contactoId + '">' + esc(s.accion.texto) + '</a>') + '</div>\n        </article>').join('') + '\n      </div>';
  if (variante === 'lista') return '<ul class="rasgos">' + x.items.map(it => '\n        <li class="rasgo"' + datos(it) + '><span class="rasgo__icono">' + icono(it.icono || it.nombre) + '</span><div><h3>' + esc(it.nombre) + '</h3>' + (it.texto ? '<p>' + esc(it.texto) + '</p>' : '') + (it.precio ? '<span class="precio">' + esc(it.precio) + '</span>' : '') + (x.carrito ? '<div>' + agregar(it) + '</div>' : '') + '</div></li>').join('') + '\n      </ul>';
  const etiqueta = (it, clase = '') => (it.etiqueta ? '<span class="etiqueta' + clase + '">' + esc(it.etiqueta) + '</span>' : '');
  const tarjeta = it => '<article class="tarjeta"' + datos(it) + '>' + (it.foto ? '\n          ' + imagen(s, it.foto, ' class="tarjeta__foto" loading="lazy"') + etiqueta(it, ' etiqueta--foto') : '') + '\n          <div class="tarjeta__cuerpo">' + (it.foto ? '' : '<span class="tarjeta__icono">' + icono(it.icono || it.nombre) + '</span>') + '<h3>' + esc(it.nombre) + '</h3>' + (it.texto ? '<p>' + esc(it.texto) + '</p>' : '') + (it.foto ? '' : etiqueta(it)) + (it.precio || x.carrito ? '<div class="tarjeta__pie">' + (it.precio ? '<span class="precio">' + esc(it.precio) + '</span>' : '<span></span>') + agregar(it) + '</div>' : '') + '</div>\n        </article>';
  return filtros + '<div class="rejilla' + columnas(x.items.length) + '">\n        ' + x.items.map(tarjeta).join('\n        ') + '\n      </div>';
}

function datosContacto(s) {
  const li = [];
  li.push('<li>' + icono('whatsapp') + '<span><a href="https://wa.me/' + s.whatsapp + '">WhatsApp ' + esc(telefonoBonito(s.whatsapp)) + '</a></span></li>');
  li.push('<li>' + icono('telefono') + '<span><a href="tel:+' + s.whatsapp + '">' + esc(telefonoBonito(s.whatsapp)) + '</a></span></li>');
  if (s.direccion) li.push('<li>' + icono('ubicacion') + '<span>' + esc(s.direccion) + '</span></li>');
  if (s.horarios.length) li.push('<li>' + icono('reloj') + '<span>' + s.horarios.map(h => esc(h.dias + ': ' + h.horas)).join('<br>') + '</span></li>');
  return '<ul class="contacto__lista">' + li.join('') + '</ul>';
}

const CALLES = '<svg class="mapa__calles" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" aria-hidden="true"><path stroke-width="10" d="M-10 210C90 180 150 215 250 170S360 110 420 120M120 -10L170 310"/><path stroke-width="4" d="M-10 60h430M-10 130h160M250 -10v200M320 120l40 190M40 -10l20 230M170 260h250"/></svg>';

function seccion(s, x) {
  const abre = '<section class="' + clasesDe(x) + '" id="' + x.id + '">\n      <div class="contenedor">\n      ', cierra = '\n      </div>\n    </section>';
  switch (x.tipo) {
    case 'catalogo': return abre + cabeza(x) + itemsCatalogo(s, x) + cierra;
    case 'nosotros': {
      const parrafos = x.parrafos.length ? x.parrafos : [x.texto];
      const titulo = x.titulo ? '<h2>' + esc(x.titulo) + '</h2>' : '';
      const cuerpo = parrafos.filter(Boolean).map(p => '\n          <p>' + esc(p) + '</p>').join('') + (x.puntos.length ? '\n          <ul class="puntos">' + x.puntos.map(p => '<li>' + icono('check') + '<span>' + esc(p) + '</span></li>').join('') + '</ul>' : '');
      const cifras = x.cifras.length ? '\n          <div class="cifras">' + x.cifras.map(c => '<div><strong>' + esc(c.numero) + '</strong><span>' + esc(c.texto) + '</span></div>').join('') + '</div>' : '';
      if (x.foto) return abre + '<div class="dividida">\n        <div class="dividida__texto">\n          ' + titulo + cuerpo + cifras + '\n        </div>\n        <figure class="dividida__foto">' + imagen(s, x.foto, ' loading="lazy"') + '</figure>\n      </div>' + cierra;
      /* sin foto: título a un lado y texto al otro, para que no quede medio lado vacío */
      return abre + '<div class="dividida dividida--texto">\n        <div class="dividida__texto">' + titulo + cifras + '</div>\n        <div class="dividida__texto">' + cuerpo + '\n        </div>\n      </div>' + cierra;
    }
    case 'pasos': return abre + cabeza(x) + '<ol class="pasos" style="--n:' + Math.min(x.items.length, 4) + '">' + x.items.map(p => '\n        <li class="paso"><h3>' + esc(p.titulo) + '</h3><p>' + esc(p.texto) + '</p></li>').join('') + '\n      </ol>' + cierra;
    case 'galeria': {
      const pocas = x.fotos.length < 5;
      return abre + cabeza(x) + '<div class="galeria' + (pocas ? ' galeria--pocas' : '') + '" data-galeria' + (pocas ? ' style="--n:' + x.fotos.length + '"' : '') + '>' + x.fotos.map(f => '\n        <button type="button" class="galeria__foto" aria-label="Ampliar foto">' + imagen(s, f, ' loading="lazy"') + '</button>').join('') + '\n      </div>' + cierra;
    }
    case 'testimonios': {
      const figura = (t, grande) => '<figure class="opinion' + (grande ? ' opinion--grande' : '') + '"><blockquote><p>«' + esc(t.texto) + '»</p></blockquote><figcaption><span class="opinion__inicial" aria-hidden="true">' + esc(t.nombre.trim().charAt(0).toUpperCase()) + '</span><span><b>' + esc(t.nombre) + '</b>' + (t.detalle ? '<small>' + esc(t.detalle) + '</small>' : '') + '</span></figcaption></figure>';
      const grande = x.items.length !== 2 && x.items.length !== 4;
      return abre + cabeza(x, true) + '<div class="opiniones' + (x.items.length === 1 ? ' opiniones--una' : '') + '">\n        ' + x.items.map((t, i) => figura(t, grande && i === 0)).join('\n        ') + '\n      </div>' + (x.ejemplo ? '\n      <p class="nota-ejemplo">Opiniones de ejemplo: cámbialas por las de tus clientes antes de publicar.</p>' : '') + cierra;
    }
    case 'preguntas': return abre + '<div class="preguntas-rejilla">\n        ' + cabeza(x) + '<div class="preguntas">' + x.items.map(q => '\n          <details name="preguntas-' + x.id + '"><summary>' + esc(q.p) + '</summary><p>' + esc(q.r) + '</p></details>').join('') + '\n        </div>\n      </div>' + cierra;
    case 'planes': return abre + cabeza(x, true) + '<div class="planes planes--' + x.planes.length + '">' + x.planes.map(p => '\n        <article class="plan' + (p.destacado ? ' plan--destacado' : '') + '"><h3 class="plan__nombre">' + esc(p.nombre) + (p.destacado ? ' <span class="insignia">Recomendado</span>' : '') + '</h3>' + (p.precio ? '<p class="plan__precio"><strong>' + esc(p.precio) + '</strong>' + (p.periodo ? '<span>' + esc(p.periodo) + '</span>' : '') + '</p>' : '') + (p.incluye.length ? '<ul class="plan__incluye">' + p.incluye.map(i => '<li>' + icono('check') + '<span>' + esc(i) + '</span></li>').join('') + '</ul>' : '') + '<a class="boton' + (p.destacado ? '' : ' boton--borde') + '" href="#' + s.contactoId + '">' + esc(p.boton || s.accion.texto) + '</a></article>').join('') + '\n      </div>' + cierra;
    case 'ubicacion': {
      const h = leerHorarios(s.horarios);
      const mapa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((s.direccion || s.negocio + ' República Dominicana'));
      return abre + '<div class="ubicacion">\n        <div>\n          ' + cabeza(x) + (h.length ? '<p class="abierto" data-horarios="' + esc(JSON.stringify(h)) + '" hidden></p>\n          ' : '') + (s.horarios.length ? '<dl class="horario">' + s.horarios.map(r => '<div><dt>' + esc(r.dias) + '</dt><dd>' + esc(r.horas) + '</dd></div>').join('') + '</dl>' : '') + (s.direccion ? '\n          <p class="direccion">' + icono('ubicacion') + '<span>' + esc(s.direccion) + '</span></p>' : '') + '\n        </div>\n        <div class="mapa">' + CALLES + '<div class="mapa__pin">' + icono('ubicacion') + '<b>' + esc(s.negocio) + '</b><a class="boton boton--chico" href="' + mapa + '">Cómo llegar</a></div></div>\n      </div>' + cierra;
    }
    case 'llamada': {
      const b = x.boton || { texto: s.accion.texto };
      return '<section class="' + clasesDe(x) + ' llamada" id="' + x.id + '">\n      <div class="contenedor">\n        <h2>' + esc(x.titulo) + '</h2>' + (x.texto ? '\n        <p>' + esc(x.texto) + '</p>' : '') + '\n        <div class="acciones"><a class="boton" href="' + enlaceDe(s, b) + '">' + esc(b.texto) + '</a></div>' + cierra;
    }
    case 'contacto': {
      const campo = c => {
        const req = c.requerido ? ' required' : '';
        const nombre = '<span class="campo__nombre">' + esc(c.nombre) + '</span>';
        const auto = c.tipo === 'tel' ? ' autocomplete="tel"' : c.tipo === 'email' ? ' autocomplete="email"' : /^nombre/i.test(c.nombre) ? ' autocomplete="name"' : '';
        if (c.tipo === 'textarea') return '<label class="campo campo--ancho">' + nombre + '<textarea name="' + esc(c.nombre) + '" rows="4"' + req + '></textarea></label>';
        if (c.tipo === 'select') return '<label class="campo">' + nombre + '<select name="' + esc(c.nombre) + '"' + req + '><option value="">Elige…</option>' + c.opciones.map(o => '<option>' + esc(o) + '</option>').join('') + '</select></label>';
        return '<label class="campo">' + nombre + '<input type="' + c.tipo + '" name="' + esc(c.nombre) + '"' + auto + req + '></label>';
      };
      const cortos = x.campos.filter(c => c.tipo !== 'textarea');
      const campos = x.campos.map(campo);
      if (cortos.length % 2 === 1) { const i = x.campos.lastIndexOf(cortos[cortos.length - 1]); campos[i] = campos[i].replace('class="campo"', 'class="campo campo--ancho"'); }
      return abre + '<div class="contacto">\n        <div>\n          ' + cabeza(x) + datosContacto(s) + '\n        </div>\n        <form class="formulario" data-whatsapp="' + s.whatsapp + '" data-asunto="' + esc(x.asunto && !/^(cont[aá]ct|escr[ií]b|env[ií]a|ubic)/i.test(x.asunto) ? x.asunto : /type="date"/.test(campos.join('')) ? 'Quiero reservar una cita' : 'Te escribo desde tu página') + '">\n          ' + campos.join('\n          ') + '\n          <button type="submit" class="boton">' + esc(x.boton || 'Enviar por WhatsApp') + '</button>\n          <p class="formulario__estado" role="status"></p>\n        </form>\n      </div>' + cierra;
    }
    default: return abre + cabeza(x) + limpiarHtmlLibre(x.html, ['inicio', 'contenido', 'navegacion', ...s.secciones.map(y => y.id)]) + cierra;
  }
}

const fuentes = e => {
  const f = ([n, ejes]) => 'family=' + n.replace(/ /g, '+') + (ejes ? ':' + ejes : '');
  return 'https://fonts.googleapis.com/css2?' + f(e.titulos) + '&' + f(e.texto) + '&display=swap';
};

/* Enlace de una red: «@usuario» es Instagram; un enlace se deja como está */
const redDe = r => { const u = r.match(/^(?:https?:\/\/)?((?:www\.)?(instagram|facebook|tiktok|youtube|x|twitter)\.com\/[\w@./-]+)$/i); if (u) return ['https://' + u[1], u[2][0].toUpperCase() + u[2].slice(1)]; const m = r.match(/@([\w.]{2,40})/); return m ? ['https://www.instagram.com/' + m[1], 'Instagram @' + m[1]] : null; };
/* El botón de WhatsApp abre con el mensaje ya escrito; si no hay número, la página lo dice en vez de mostrar uno falso */
function ponerWhatsapp(html, s) {
  if (!s.numeroEjemplo) return html.replace(new RegExp('https://wa\\.me/' + s.whatsapp + '"', 'g'), () => 'https://wa.me/' + s.whatsapp + '?text=' + encodeURIComponent('Hola, ' + s.negocio + '. Vi su página y quiero más información.') + '" target="_blank" rel="noopener"');
  const n = telefonoBonito(s.whatsapp);
  return html.split('<li>' + icono('telefono') + '<span><a href="tel:+' + s.whatsapp + '">' + n + '</a></span></li>').join('').split('https://wa.me/' + s.whatsapp).join('#' + s.contactoId).split('WhatsApp ' + n).join('WhatsApp: pendiente').split('data-whatsapp="' + s.whatsapp + '"').join('data-whatsapp=""');
}
export function renderHtml(s) { return ponerWhatsapp(armarHtml(s), s); }
function armarHtml(s) {
  const e = estiloDe(s.estilo), c = paleta(s.colores, s.estilo);
  const inicial = esc(sinAcentos(s.negocio).replace(/[^a-z0-9]/gi, '').charAt(0).toUpperCase() || 'X');
  const favicon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="' + c.primario + '"/><text x="16" y="22" font-family="system-ui,sans-serif" font-size="18" font-weight="700" text-anchor="middle" fill="' + c['sobre-primario'] + '">' + inicial + '</text></svg>');
  const desc = s.descripcion || s.lema || s.secciones[0].texto || s.negocio;
  const ld = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: s.negocio, description: desc, ...(s.numeroEjemplo ? {} : { telephone: '+' + s.whatsapp }), ...(s.direccion ? { address: s.direccion } : {}) };
  const boton = s.secciones.find(x => x.id === s.contactoId);
  const textoBoton = s.accion.texto.length <= 22 ? s.accion.texto : 'Escríbenos';
  const destino = s.accion.ir && s.secciones.some(x => x.id === s.accion.ir) ? s.accion.ir : boton.id;
  const signo = (s.fotosUrl && s.fotosUrl.logo ? '<img class="marca__logo" src="' + esc(s.fotosUrl.logo) + '" alt="Logo de ' + esc(s.negocio) + '" width="120" height="120">' : '<span class="marca__signo" aria-hidden="true">' + inicial + '</span>') + '<span class="marca__texto">' + esc(s.negocio) + '</span>';
  const enlaces = s.menu.map(m => '<li><a href="#' + m.id + '">' + esc(m.texto) + '</a></li>').join('');
  return '<!DOCTYPE html>\n<html lang="es">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n'
    + '  <title>' + esc(s.negocio + (s.lema && s.lema.length < 60 ? ' · ' + s.lema.replace(/\.$/, '') : '')) + '</title>\n'
    + '  <meta name="description" content="' + esc(desc) + '">\n  <meta property="og:title" content="' + esc(s.negocio) + '">\n  <meta property="og:description" content="' + esc(desc) + '">\n  <meta property="og:type" content="website">\n' + (Object.values(s.fotosUrl || {})[0] ? '  <meta property="og:image" content="' + esc(Object.values(s.fotosUrl)[0]) + '">\n' : '') + '  <meta name="theme-color" content="' + c.fondo + '">\n'
    + '  <link rel="icon" href="' + favicon + '">\n  <link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <link rel="stylesheet" href="' + esc(fuentes(e)) + '">\n'
    + '  <link rel="stylesheet" href="css/base.css">\n  <link rel="stylesheet" href="css/marca.css">\n  <script>document.documentElement.classList.add(\'js\')</script>\n  <script src="js/base.js" defer></script>\n'
    + (s.extraJs ? '  <script src="js/extra.js" defer></script>\n' : '')
    + '  <script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n</head>\n'
    + '<body data-negocio="' + esc(s.negocio) + '" data-whatsapp="' + s.whatsapp + '">\n'
    + '  <a class="saltar" href="#contenido">Saltar al contenido</a>\n'
    + '  <header class="cabecera">\n    <div class="contenedor cabecera__fila">\n      <a class="marca" href="#inicio">' + signo + '</a>\n      <button type="button" class="menu-boton" aria-expanded="false" aria-controls="navegacion"><span class="solo-lectores">Abrir menú</span><span class="menu-boton__barras" aria-hidden="true"></span></button>\n      <nav class="menu" id="navegacion" aria-label="Principal">\n        <ul>' + enlaces + '</ul>\n        <a class="boton boton--chico" href="#' + destino + '">' + esc(textoBoton) + '</a>\n      </nav>\n    </div>\n  </header>\n'
    + '  <main id="contenido">\n    ' + [portada(s, s.secciones[0]), ...s.secciones.slice(1).map(x => seccion(s, x))].join('\n\n    ') + '\n  </main>\n'
    + '  <footer class="pie">\n    <div class="contenedor pie__rejilla">\n      <div><a class="marca" href="#inicio">' + signo + '</a>' + (s.lema ? '<p class="pie__lema">' + esc(s.lema) + '</p>' : '') + '</div>\n'
    + '      <div><h2>Secciones</h2><ul>' + enlaces + '</ul></div>\n'
    + '      <div><h2>Contacto</h2><ul><li><a href="https://wa.me/' + s.whatsapp + '">WhatsApp ' + esc(telefonoBonito(s.whatsapp)) + '</a></li>' + (s.redes || []).map(redDe).filter(Boolean).map(([u, n]) => '<li><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(n) + '</a></li>').join('') + (s.direccion ? '<li>' + esc(s.direccion) + '</li>' : '') + s.horarios.map(h => '<li>' + esc(h.dias + ': ' + h.horas) + '</li>').join('') + '</ul></div>\n    </div>\n'
    + '    <div class="contenedor pie__base"><p>© <span data-anio>' + new Date().getFullYear() + '</span> ' + esc(s.negocio) + '</p><a class="pie__subir" href="#inicio">Volver arriba ' + icono('arriba') + '</a></div>\n  </footer>\n'
    + '  <div class="flotantes"><a class="flotante flotante--whatsapp" href="https://wa.me/' + s.whatsapp + '" aria-label="Escríbenos por WhatsApp">' + icono('whatsapp') + '</a></div>\n</body>\n</html>\n';
}

/* ---------- CSS propio del sitio (lo escribe el modelo): se valida regla por regla ---------- */
export function leerCss(css) {
  const t = String(css || '').replace(/\/\*[\s\S]*?\*\//g, ''), raiz = [], pila = [raiz];
  let actual = '', com = '', nivel = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (com) { actual += c; if (c === com && t[i - 1] !== '\\') com = ''; continue; }
    if (c === '"' || c === "'") { com = c; actual += c; continue; }
    if (c === '(') nivel++; else if (c === ')') nivel = Math.max(0, nivel - 1);
    if (c === '{' && !nivel) { const nodo = { sel: actual.trim(), hijos: [] }; pila[pila.length - 1].push(nodo); pila.push(nodo.hijos); actual = ''; continue; }
    if (c === '}' && !nivel) { if (pila.length > 1) { if (actual.trim()) pila[pila.length - 1].push({ decl: actual.trim() }); pila.pop(); } actual = ''; continue; }
    if (c === ';' && !nivel) { if (actual.trim()) pila[pila.length - 1].push({ decl: actual.trim() }); actual = ''; continue; }
    actual += c;
  }
  while (pila.length > 1) { pila.pop(); } /* reglas sin cerrar: se quedan con lo que alcanzaron */
  return raiz;
}
const COLOR_SUELTO = /(#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|\b(white|black|red|blue|green|gray|grey|yellow|orange|purple|pink)\b)/i;
function declValida(d, selector) {
  const i = d.indexOf(':'); if (i < 1) return false;
  const prop = d.slice(0, i).trim().toLowerCase(), val = d.slice(i + 1).trim().toLowerCase();
  if (!/^-{0,2}[a-z][a-z-]*$/.test(prop) || !val || /expression\s*\(|javascript:|@import|url\(\s*['"]?(?!data:image\/svg)/.test(val)) return false;
  if (prop === 'display' && /none/.test(val)) return false;
  if (prop === 'visibility' && /hidden/.test(val)) return false;
  if (prop === 'opacity' && /^0(\.0+)?(\s*!important)?$/.test(val)) return false;
  if (prop === 'position' && /fixed/.test(val)) return false;
  if (/^(min-)?(width|height)$/.test(prop) && /(\d{3,}px|\b\d{2,}(\.\d+)?(vw|rem)\b)/.test(val) && !/clamp|min\(/.test(val)) return false;
  if ((prop === 'color' || prop === '-webkit-text-fill-color') && COLOR_SUELTO.test(val.replace(/var\([^)]*\)/g, ''))) return false;
  if (prop === '-webkit-background-clip' || prop === 'background-clip') return !/text/.test(val);
  if (prop === 'font-family' && !/var\(--fuente/.test(val)) return false;
  if (/^overflow/.test(prop) && /(^|,)\s*(html|body|:root)\b/.test(selector)) return false;
  if (/^--(fondo|texto|primario|superficie|sobre|tinta|oscuro|acento)/.test(prop)) return false;
  return true;
}
const SELECTOR_PROHIBIDO = /\.(menu|menu-boton|cabecera__fila|flotantes|carrito|velo|lightbox|solo-lectores|saltar|oculto)\b/;
export function limpiarCss(css) {
  const salida = nodos => nodos.map(n => {
    if (n.decl !== undefined) return '';
    const sel = n.sel.replace(/\s+/g, ' ');
    if (!sel) return '';
    if (sel.startsWith('@')) {
      if (/^@(media|supports|container)\b/i.test(sel)) { const d = salida(n.hijos); return d ? sel + ' {\n' + d.replace(/^/gm, '  ') + '\n}' : ''; }
      if (/^@keyframes\s/i.test(sel)) return sel + ' {\n' + n.hijos.map(h => h.sel ? '  ' + h.sel + ' { ' + h.hijos.filter(x => x.decl && /^(transform|opacity|clip-path|filter|background-position|letter-spacing)\s*:/i.test(x.decl)).map(x => x.decl + ';').join(' ') + ' }' : '').filter(Boolean).join('\n') + '\n}';
      return '';
    }
    if (sel.split(',').some(p => SELECTOR_PROHIBIDO.test(p))) return '';
    const decls = n.hijos.filter(h => h.decl !== undefined && declValida(h.decl, sel)).map(h => h.decl);
    const hijos = salida(n.hijos);
    if (!decls.length && !hijos) return '';
    return sel + ' {\n' + decls.map(d => '  ' + d + ';').join('\n') + (hijos ? '\n' + hijos.replace(/^/gm, '  ') : '') + '\n}';
  }).filter(Boolean).join('\n');
  return salida(leerCss(css)).slice(0, 24000);
}

export function renderMarcaCss(s) {
  const e = estiloDe(s.estilo), c = paleta(s.colores, s.estilo);
  const t = e.titulos, x = e.texto;
  const vars = Object.entries(c).filter(([k]) => k !== 'oscuroTema').map(([k, v]) => '  --' + k + ': ' + v + ';').join('\n');
  return '/* Colores y letras de ' + s.negocio.replace(/\*\//g, '') + ' (estilo ' + e.nombre + ').\n   Cambia aquí un color y se actualiza toda la página. */\n:root {\n' + vars
    + '\n  --fuente-titulos: \'' + t[0] + '\', ' + t[2] + ';\n  --peso-titulos: ' + t[3] + ';\n  --fuente-texto: \'' + x[0] + '\', ' + x[2] + ';\n  --radio: ' + e.radio + ';\n  --radio-chico: ' + e.radioChico + ';\n  --radio-boton: ' + e.radioBoton + ';\n  --sombra: ' + e.sombra + ';\n' + (c.oscuroTema ? '  color-scheme: dark;\n' : '') + '}\n'
    + e.sello + (FONDOS[s.patron] ? '\n/* Fondo decorativo */\n.portada--centrada,.portada--dividida,.llamada{' + FONDOS[s.patron] + '}\n' : '') + (s.marca ? '\n' + MARCA_PROPIA + '\n' + limpiarCss(s.marca) + '\n' : '');
}

/* El sitio.json es la fuente para editar: XIOM.IA cambia este plan y vuelve a armar la página */
export function sitioParaGuardar(s) {
  const { fotoSvg, menu, contactoId, ...resto } = s;
  return JSON.stringify(resto, null, 2);
}

export function renderizar(s) {
  const archivos = [
    { ruta: 'index.html', contenido: renderHtml(s) },
    { ruta: 'css/base.css', contenido: KIT_CSS },
    { ruta: 'css/marca.css', contenido: renderMarcaCss(s) },
    { ruta: 'js/base.js', contenido: KIT_JS },
  ];
  if (s.extraJs) archivos.push({ ruta: 'js/extra.js', contenido: s.extraJs });
  archivos.push({ ruta: 'sitio.json', contenido: sitioParaGuardar(s) });
  return archivos;
}

/* Dibujo de respaldo (colores del sitio) para cuando no se puede crear la foto */
export function fotoDeRespaldo(s, id, i = 0) {
  const c = paleta(s.colores, s.estilo), h = s.fotos.find(x => x.id === id);
  const ancho = h && h.formato === 'horizontal' ? 1600 : 1200, alto = h && h.formato === 'horizontal' ? 900 : 1200;
  const a = mezcla(c.primario, c.fondo, 0.35), b = mezcla(c.primario, c.oscuro, 0.45), d = mezcla(c.acento, c.fondo, 0.25);
  const giro = (i * 67) % 360;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + ancho + '" height="' + alto + '" viewBox="0 0 ' + ancho + ' ' + alto + '"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>'
    + '<g transform="rotate(' + giro + ' ' + ancho / 2 + ' ' + alto / 2 + ')" opacity=".55"><circle cx="' + ancho * 0.72 + '" cy="' + alto * 0.3 + '" r="' + alto * 0.24 + '" fill="' + d + '"/><circle cx="' + ancho * 0.25 + '" cy="' + alto * 0.75 + '" r="' + alto * 0.38 + '" fill="none" stroke="' + c.fondo + '" stroke-width="' + alto * 0.012 + '"/><path d="M0 ' + alto * 0.62 + 'C' + ancho * 0.3 + ' ' + alto * 0.45 + ' ' + ancho * 0.6 + ' ' + alto * 0.85 + ' ' + ancho + ' ' + alto * 0.6 + '" fill="none" stroke="' + c.fondo + '" stroke-width="' + alto * 0.006 + '"/></g></svg>';
}

/* ---------- Edición: el modelo devuelve solo lo que cambia ---------- */
export function aplicarCambios(sitio, cambios) {
  const c = obj(cambios), s = structuredClone(sitio);
  for (const k of ['negocio', 'lema', 'descripcion', 'estilo', 'whatsapp', 'direccion', 'horarios', 'redes', 'accion', 'sinFotos', 'patron']) if (c[k] !== undefined && c[k] !== null && c[k] !== '' && !(Array.isArray(c[k]) && !c[k].length)) s[k] = c[k];
  if (c.colores) s.colores = { ...obj(s.colores), ...obj(c.colores) };
  if (Array.isArray(c.fotos)) { const m = new Map(lista(s.fotos, 12).map(f => [f.id, f])); for (const f of c.fotos) { const id = idDe(obj(f).id, ''); if (id) m.set(id, { ...m.get(id), ...obj(f), id }); } s.fotos = [...m.values()]; }
  let secciones = lista(s.secciones, 16).slice();
  const quitar = lista(c.quitar, 16).map(x => idDe(x, ''));
  if (quitar.length) secciones = secciones.filter(x => !quitar.includes(x.id) || x.tipo === 'portada');
  for (const nueva of lista(c.secciones, 12)) {
    const n = obj(nueva); if (!n.id && !n.tipo) continue;
    const id = idDe(n.id, '');
    let i = secciones.findIndex(x => x.id === id);
    if (i < 0 && !n.despues && n.tipo) { const t = tipoDe(n.tipo); i = t === 'portada' || t === 'contacto' ? secciones.findIndex(x => x.tipo === t) : -1; }
    const { despues, ...datos } = n;
    if (i >= 0) secciones[i] = { ...secciones[i], ...datos, id: secciones[i].id, nav: datos.nav !== undefined ? datos.nav : secciones[i].nav };
    else {
      const j = secciones.findIndex(x => x.id === idDe(despues, ''));
      const fin = secciones.findIndex(x => x.tipo === 'contacto');
      secciones.splice(j >= 0 ? j + 1 : fin >= 0 ? fin : secciones.length, 0, datos);
    }
  }
  if (Array.isArray(c.orden)) { const o = c.orden.map(x => idDe(x, '')); secciones.sort((a, b) => (o.indexOf(a.id) + 1 || 99) - (o.indexOf(b.id) + 1 || 99)); }
  s.secciones = secciones;
  if (typeof c.css === 'string' && c.css.trim()) s.marca = (s.marca ? s.marca + '\n' : '') + limpiarCss(c.css);
  if (typeof c.extraJs === 'string') s.extraJs = c.extraJs;
  return s;
}
