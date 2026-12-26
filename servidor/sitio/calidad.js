/* Lista de calidad de XIOM.IA para páginas web: las reglas que lee la IA, los arreglos que hace el programa y el control final */
import { numeros } from './entrevista.js'; import { normalizarSitio } from './render.js';
const plano = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const REGLAS_CALIDAD = `LISTA DE CALIDAD (se revisa antes de mostrar la página):
- Diseño propio para ESTE negocio: que no se parezca a la página de otro giro.
- Portada: el título dice qué ofrece y qué gana el cliente, no el nombre del negocio; una frase de apoyo y UN botón principal.
- Entre 6 y 8 secciones que le sirvan: servicios, menú o catálogo; galería; nosotros; cómo pedir o reservar; preguntas frecuentes; ubicación; contacto.
- Cada texto habla de lo que este negocio vende. Si una frase sirve para cualquier negocio, bórrala.
- Nunca digas años de experiencia, clientes, premios, garantías, asesoría, entregas, ofertas, «los mejores precios» ni puntos de referencia («cerca de», «en el corazón de») que la persona no dijo.
- No inventes ingredientes, materiales, marcas ni medidas de lo que vende.
- Precios con su unidad, tal como los dieron (RD$520 la funda).
- Preguntas frecuentes: solo las que se contestan con los datos de la ficha.`;

/* Tres juegos de colores por estilo: el nombre del negocio decide cuál, así dos barberías no salen iguales */
const PALETAS = {
  fuerte: [{}, { primario: '#d64a2f', acento: '#e0b252' }, { fondo: '#0f1518', primario: '#3fb6a8', acento: '#e07a3f' }],
  obra: [{}, { primario: '#b3341f', acento: '#f0b400' }, { primario: '#1f6b45', acento: '#f08a00' }],
  calido: [{}, { fondo: '#fffaf0', primario: '#9b2335', acento: '#c98a1b' }, { fondo: '#f7f5ea', primario: '#3f6b2f', acento: '#c4541c' }],
  elegante: [{}, { fondo: '#f8f6f1', primario: '#4a5d4e', acento: '#a9743c' }, { fondo: '#fbf6f6', primario: '#8c2f4b', acento: '#7a6a58' }],
  limpio: [{}, { primario: '#1f5fbf', acento: '#0a8a64' }, { fondo: '#f8fcfa', primario: '#14776a', acento: '#b4552d' }],
  moderno: [{}, { primario: '#0b7285', acento: '#d9480f' }, { primario: '#7b2cbf', acento: '#0a8f6a' }],
  alegre: [{}, { primario: '#1d6fd1', acento: '#e8590c' }, { primario: '#2b8a3e', acento: '#d6336c' }],
  viajero: [{}, { primario: '#1c5d99', acento: '#d9822b' }, { primario: '#3a6b35', acento: '#c8553d' }],
};
const ICONOS_OBRA = [[/pintura|esmalte|brocha|rodillo/, 'paleta'], [/cemento|block|arena|grava|varilla|zinc|madera/, 'casa']];
const juegoDe = nombre => [...plano(nombre)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 3;

/* Arreglos seguros: solo usan datos de la ficha */
export function pulirSitio(sitio, ficha, giro) {
  const s = structuredClone(sitio), P = s.secciones[0], donde = ficha.ciudad || '', cosas = ficha.ofrece.map(x => x.nombre), conPrecio = ficha.ofrece.filter(x => x.precio);
  if (giro) { s.estilo = giro.estilo; P.variante = giro.portada; }
  /* sin colores pedidos: fondo y letras del estilo del giro (así una barbería y una ferretería no salen iguales) */
  if (!ficha.colores) s.colores = giro ? { ...PALETAS[giro.estilo][juegoDe(s.negocio)] } : { primario: s.colores.primario, acento: s.colores.acento };
  const enLista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a.at(-1), min = t => t.charAt(0).toLowerCase() + t.slice(1), may = t => t.charAt(0).toUpperCase() + t.slice(1);
  if (cosas.length && (!P.titulo || plano(P.titulo) === plano(s.negocio) || plano(P.titulo).replace(plano(s.negocio), '').trim().length < 6)) P.titulo = may(enLista([...cosas.slice(0, 2).map(min), ...(cosas.length > 2 ? ['más'] : [])])) + (donde ? ' en ' + donde.split(',')[0] : '');
  if (!P.texto && cosas.length) P.texto = 'En ' + s.negocio + ' tienes ' + enLista(cosas.slice(0, 4).map(min)) + (donde ? '. Estamos en ' + donde : '') + '.';
  if (ficha.ciudad && s.direccion && !plano(s.direccion).includes(plano(ficha.ciudad))) s.direccion += ', ' + ficha.ciudad;
  if ((s.descripcion || s.lema || '').length < 20 && cosas.length) s.descripcion = s.negocio + (donde ? ' en ' + donde : '') + ': ' + enLista(cosas.slice(0, 4).map(min)) + '. Escríbenos por WhatsApp.';
  P.datos = (P.datos || []).filter(d => !/whatsapp|\d{3}-\d{4}|ubicacion/i.test(plano(d)));
  /* categorías de un solo producto dejan huecos: se quitan */
  for (const x of s.secciones) if (x.tipo === 'catalogo') { const c = new Set(x.items.map(i => i.categoria).filter(Boolean)); if (c.size && x.items.length / c.size < 2) for (const i of x.items) i.categoria = ''; x.variante = x.items.length >= 6 && s.estilo === 'calido' ? 'carta' : s.estilo === 'obra' ? 'tarjetas' : s.estilo === 'calido' ? 'carta' : x.items.length % 2 ? 'tarjetas' : 'lista'; for (const i of x.items) { const o = ficha.ofrece.find(z => plano(z.nombre) === plano(i.nombre)); if (o && o.precio && numeros(o.precio).size) i.precio = pesos(o.precio); } if (ficha.objetivo === 'vender') x.carrito = true; if (s.estilo !== 'calido' && /^(menu|men\u00fa|)$/i.test(x.nav)) x.nav = ficha.objetivo === 'citas' ? 'Servicios' : s.estilo === 'obra' ? 'Productos' : x.nav && 'Servicios'; if (s.estilo === 'obra') for (const i of x.items) i.icono = ICONOS_OBRA.find(([re]) => re.test(plano(i.nombre)))?.[1] || 'herramienta'; if (/barber/.test(plano(ficha.tipo + ' ' + s.negocio))) for (const i of x.items) i.icono = 'tijeras'; }
  /* «9 a 6» es de la mañana a la tarde; solo se aclara cuando no hay duda */
  for (const h of s.horarios) { const m = h.horas.match(/^\D{0,6}(\d{1,2})(?::(\d{2}))?\s*(?:a|-|–)\s*(?:las\s*)?(\d{1,2})(?::(\d{2}))?$/i); if (m && +m[1] >= 7 && +m[1] <= 11 && +m[3] >= 1 && +m[3] <= 12) h.horas = m[1] + ':' + (m[2] || '00') + ' a. m. – ' + m[3] + ':' + (m[4] || '00') + (+m[3] === 12 ? ' m.' : ' p. m.'); }
  const hay = t => s.secciones.some(x => x.tipo === t), antes = nuevas => { const i = s.secciones.findIndex(x => x.tipo === 'ubicacion' || x.tipo === 'contacto'); s.secciones.splice(i < 0 ? s.secciones.length : i, 0, ...nuevas); };
  /* Los pasos y preguntas de la IA que quedaron cortos tras quitar lo inventado se cambian por los seguros */
  s.secciones = s.secciones.filter(x => !((x.tipo === 'pasos' || x.tipo === 'preguntas') && x.items.length < 3));
  if (!hay('pasos')) antes([ficha.objetivo === 'citas' ? { tipo: 'pasos', id: 'como-reservar', titulo: 'Cómo reservar', items: [{ titulo: 'Elige', texto: 'Mira los servicios y sus precios.' }, { titulo: 'Escribe', texto: 'Llena el formulario con el día y la hora que quieres.' }, { titulo: 'Confirma', texto: 'Tu solicitud se abre en WhatsApp, lista para enviar.' }] } : { tipo: 'pasos', id: 'como-pedir', titulo: 'Cómo pedir', items: [{ titulo: 'Elige', texto: 'Mira la lista y decide qué necesitas.' }, { titulo: 'Escribe', texto: 'Mándanos tu pedido por WhatsApp desde esta página.' }, { titulo: 'Confirma', texto: 'Te respondemos por el mismo chat.' }] }]);
  if (!hay('preguntas')) { const it = [ficha.ciudad || ficha.direccion ? { p: '¿Dónde están?', r: 'En ' + [ficha.direccion, ficha.ciudad].filter(Boolean).join(', ') + '.' } : 0, ficha.horario ? { p: '¿Cuál es el horario?', r: may(ficha.horario) + '.' } : 0, conPrecio.length ? { p: '¿Qué precios tienen?', r: may(enLista(conPrecio.slice(0, 3).map(x => min(x.nombre) + ' ' + pesos(x.precio)))) + (cosas.length > 3 ? '. La lista completa está más arriba.' : '.') } : 0, { p: ficha.objetivo === 'citas' ? '¿Cómo reservo?' : '¿Cómo hago un pedido?', r: 'Escríbenos por WhatsApp desde el botón verde o con el formulario de contacto.' }].filter(Boolean); antes([{ tipo: 'preguntas', id: 'preguntas', titulo: 'Preguntas frecuentes', items: it }]); }
  if (!hay('ubicacion') && (ficha.ciudad || ficha.direccion)) { const i = s.secciones.findIndex(x => x.tipo === 'contacto'); s.secciones.splice(i < 0 ? s.secciones.length : i, 0, { tipo: 'ubicacion', id: 'ubicacion', titulo: 'Dónde estamos' }); }
  /* más de una foto disponible y ninguna galería: se agrega */
  if (!hay('galeria') && giro && giro.fotos.length >= (hay('nosotros') ? 4 : 3)) antes([{ tipo: 'galeria', id: 'galeria', titulo: 'Un vistazo', fotos: ['a', 'b'] }]);
  const r = normalizarSitio(s, { pedido: s.numeroEjemplo ? '' : s.whatsapp }); r.carpeta = sitio.carpeta; return r;
}
const pesos = p => (/^\s*(rd)?\$/i.test(p) || !/\d/.test(p) ? p.trim() : /^\d/.test(p.trim()) ? 'RD$' + p.trim().replace(/\s*pesos?/i, '').replace(/^\d{4,}/, n => (+n).toLocaleString('en-US')) : p.trim());

/* Control final sobre la página ya armada. Devuelve lo que NO cumple (vacío = pasa la lista) */
export function revisarCalidad(s, html) {
  const f = [], P = s.secciones[0], tipos = s.secciones.map(x => x.tipo), t = plano(html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')), malo = (c, m) => { if (c) f.push(m); };
  malo(new Set((html.match(/family=([^:&"]+)/g) || [])).size > 2, 'usa más de dos tipografías');
  malo(!/name="viewport"/.test(html), 'no está preparada para celular');
  malo(plano(P.titulo) === plano(s.negocio) || !P.titulo || !P.texto, 'la portada no dice claro qué ofrece'); malo(!/class="acciones"><a class="boton"/.test(html), 'falta el botón principal');
  malo(tipos.length < 6, 'tiene pocas secciones'); malo(!tipos.some(x => x === 'catalogo' || x === 'planes'), 'no muestra lo que vende');
  malo(!s.numeroEjemplo && !/wa\.me\/\d+\?text=\w/.test(html), 'el WhatsApp no lleva mensaje escrito');
  malo(/bienvenid[oa]s? a|soluciones innovadoras|calidad y excelencia|lorem ipsum|undefined|\bnull\b|nan\b/.test(t), 'tiene frases gastadas o texto roto');
  malo(tipos.includes('testimonios') && s.secciones.find(x => x.tipo === 'testimonios').ejemplo, 'tiene opiniones inventadas');
  malo((html.match(/<img\b[^>]*>/g) || []).some(i => !/alt="[^"]{5,}"/.test(i) || !/width="\d+"/.test(i)), 'hay fotos sin descripción o sin medida');
  malo((html.match(/<h1\b/g) || []).length !== 1 || !/<title>[^<]{5,}/.test(html) || !/name="description" content="[^"]{20,}/.test(html) || !/og:title/.test(html), 'le falta algo para Google o para compartirla');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])); malo([...html.matchAll(/href="#([^"]*)"/g)].some(m => !ids.has(m[1])), 'hay enlaces que no llevan a nada'); malo((html.match(/\sid="([^"]+)"/g) || []).length !== ids.size, 'hay identificadores repetidos');
  return f;
}
