/* Pruebas del servidor completo (worker.js) con internet, IA y bases de mentira: no usa claves, no gasta cupo y no toca los datos reales.
   Cada bloque cuida un fallo que ya pasó una vez.  Uso: node servidor.test.mjs */
import { registerHooks } from 'node:module'; import fs from 'node:fs'; import assert from 'node:assert';
import { createClient } from '@libsql/client'; import { turso } from './turso.js'; import { conBases } from './bases.js'; import { clasesDe, idsDe } from './pagina.js';
registerHooks({ load(url, ctx, sigue) { const s = t => ({ format: 'module', shortCircuit: true, source: 'export default ' + t }); if (/\.md$/.test(url)) return s(JSON.stringify(fs.readFileSync(new URL(url), 'utf8'))); if (/\.json$/.test(url)) return s(fs.readFileSync(new URL(url), 'utf8')); return sigue(url, ctx); } });
/* El tiempo corre 50 veces más rápido, parejo: las esperas largas (20 s, 12 s, latidos) y el reloj con que se mide el descanso de cada IA */
const reloj = globalThis.setTimeout, cada = globalThis.setInterval, horaReal = Date.now, inicio = horaReal(); Date.now = () => inicio + (horaReal() - inicio) * 50; globalThis.setTimeout = (f, ms, ...a) => reloj(f, ms >= 1000 ? ms / 50 : ms, ...a); globalThis.setInterval = (f, ms, ...a) => cada(f, ms / 50, ...a);
const log = console.log; console.log = () => {};
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const esperar = ms => new Promise(r => reloj(r, ms)); const titulo = t => log('• ' + t + '  (' + ((horaReal() - inicio) / 1000).toFixed(0) + ' s)');
const hasta = async f => { for (let i = 0; i < 150; i++) { const x = await f(); if (x) return x; await esperar(20); } return null; };

/* ---------- Mundo de mentira ---------- */
const cD1 = createClient({ url: ':memory:' }), cT = createClient({ url: ':memory:' }); /* dos bases vacías que viven solo en la memoria */
const cuenta = { d1: 0, copias: 0, internet: 0, sql: [] };
const real = turso(cD1), envolver = s => ({ ...s, bind: (...a) => envolver(s.bind(...a)), ...Object.fromEntries(['run', 'all', 'first', 'raw'].map(k => [k, (...a) => { cuenta.d1++; cuenta.sql.push(s.sql); return s[k](...a); }])) });
const D1 = { prepare: q => envolver(real.prepare(q)), batch: l => { cuenta.d1++; cuenta.sql.push(...l.map(x => x.sql)); return real.batch(l); } };
const crear = () => new Proxy(cT, { get: (t, k) => (k === 'execute' || k === 'batch' ? (...a) => { cuenta.copias++; return t[k](...a); } : t[k]) });
let IA = () => 'Hola, soy la prueba.', pedidos = [], pasos = 0, romper = 0;
globalThis.fetch = async (u, o = {}) => {
  const url = new URL(typeof u === 'string' ? u : u.url || String(u)); cuenta.internet++;
  if (url.hostname === 'fonts.googleapis.com') return new Response(null, { status: 200 });
  if (!/chat\/completions/.test(url.pathname)) return new Response('{}', { status: 404 });
  const b = JSON.parse(o.body), quien = /groq/.test(url.hostname) ? 'groq' : /cerebras/.test(url.hostname) ? 'cerebras' : /z\.ai/.test(url.hostname) ? 'zai' : /openrouter/.test(url.hostname) ? 'openrouter' : 'gemini'; pedidos.push({ quien, ...b });
  const t = await IA(b, quien); if (typeof t !== 'string') return new Response('{"error":{"message":"Rate limit reached"}}', { status: t.falla });
  if (!b.stream) return Response.json({ choices: [{ message: { content: t }, finish_reason: 'stop' }] });
  const enc = new TextEncoder(), partes = t.match(/[\s\S]{1,40}/g) || []; let i = 0;
  return new Response(new ReadableStream({ async pull(c) { if (pasos) await esperar(pasos); if (romper && i >= romper) return c.close(); if (i >= partes.length) { c.enqueue(enc.encode('data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n')); return c.close(); } c.enqueue(enc.encode('data: ' + JSON.stringify({ choices: [{ delta: { content: partes[i++] } }] }) + '\n\n')); } }));
};
const VARS = { CLAVE_BOD: 'maestra', GROQ_CLAVE: 'x', CEREBRAS_CLAVE: 'x', ZAI_CLAVE: 'x', GROQ_MODELOS: 'openai/gpt-oss-120b', CEREBRAS_MODELOS: 'gpt-oss-120b', ZAI_MODELOS: 'glm-4.5-flash', MODELOS: '@cf/x', GITHUB_TOKEN: 'x' };
const despertar = async () => (await import('./worker.js?vez=' + Math.random())).default; /* un servidor recién despertado: sin nada en la memoria */
function entorno(w) { const pend = [], ctx = { waitUntil: p => pend.push(Promise.resolve(p).catch(() => {})) }, env = conBases({ ...VARS, DB: D1, AI: { run: async () => { throw new Error('4006 daily free allocation'); } }, TURSO_URL: 'x', TURSO_TOKEN: 'x' }, { crear, ctx }); env.YO = { fetch: (u, o) => w.fetch(new Request(u, o), entorno(w).env, entorno(w).ctx) }; return { env, ctx, fin: async () => { for (let i = 0; i < pend.length; i++) await pend[i]; } }; }
const pedir = async (w, ruta, cuerpo, clave = 'maestra') => { const x = entorno(w); const r = await w.fetch(new Request('https://x.prueba' + ruta, { method: cuerpo ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined }), x.env, x.ctx); return Object.assign(r, { fin: x.fin }); };
const texto = async r => { const t = (await r.text()).split('\n').filter(l => l.startsWith('data:')).map(l => JSON.parse(l.slice(5)).t || '').join(''); await r.fin(); return t; };
const fila = async (q, ...a) => (await cD1.execute({ sql: q, args: a })).rows[0]; const guardado = async c => (await fila("SELECT texto FROM mensajes WHERE chat = ? AND rol = 'bod' ORDER BY id DESC LIMIT 1", c))?.texto;
const cero = () => { cuenta.d1 = cuenta.copias = cuenta.internet = 0; cuenta.sql.length = 0; pedidos.length = 0; };
const charla = (w, mensaje, o = {}) => pedir(w, '/chat', { chat: 'c1', mensaje, historial: [], dispositivo: 'pc', ...o });

try {
  titulo('Arranque: antes gastaba 40 de las 50 llamadas gratis');
  let w = await despertar(); await texto(await charla(w, 'hola'));
  ok((await fila("SELECT valor FROM ajustes WHERE clave = 'esquema'")).valor.length > 4, 'la base nueva queda creada y con su huella');
  const tablas = async c => (await c.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")).rows.map(r => r.name).join();
  ok(await tablas(cD1) === await tablas(cT), 'las dos bases tienen las mismas tablas');
  w = await despertar(); cero(); await (await pedir(w, '/laptop')).fin();
  ok(!cuenta.sql.some(q => /create (virtual )?table/i.test(q)) && cuenta.d1 <= 4 && cuenta.copias <= 1, 'al despertar basta una lectura: no vuelve a crear las tablas'); /* la copia es la marca de «laptop prendida» */
  w = await despertar(); cero(); await texto(await charla(w, 'hola'));
  ok(cuenta.copias + cuenta.internet <= 20, 'mensaje normal recién despertado: ' + (cuenta.copias + cuenta.internet) + ' de 50 llamadas');
  await cD1.execute({ sql: "UPDATE ajustes SET valor = 'viejo' WHERE clave = 'esquema'" }); w = await despertar(); cero(); await (await pedir(w, '/laptop')).fin();
  ok(cuenta.sql.some(q => /create table/i.test(q)) && cuenta.copias <= 4, 'si el esquema cambia se actualiza en lote: ' + cuenta.copias + ' llamadas en vez de 40');
  /* los números de las dos bases siguen iguales aunque ya no se creen las tablas al despertar */
  await cT.execute("INSERT INTO mensajes (id, chat, rol, texto, creado) VALUES (900, 'viejo', 'yo', 'x', 1)"); await cT.execute('DELETE FROM mensajes WHERE id = 900');
  w = await despertar(); await texto(await charla(w, 'mismo numero', { chat: 'ids' })); const a = await fila("SELECT id FROM mensajes WHERE chat = 'ids' ORDER BY id LIMIT 1"), b = (await cT.execute("SELECT id FROM mensajes WHERE chat = 'ids' ORDER BY id LIMIT 1")).rows[0];
  ok(a && b && a.id === b.id, 'la copia usa el mismo número que la principal (' + a?.id + ' y ' + b?.id + ')');

  titulo('Sin cupo: antes, con varias IA agotadas, tampoco llegaba a probar las demás');
  w = await despertar(); cero(); IA = (_, q) => (q === 'zai' ? 'Aquí estoy.' : { falla: 429 }); ok(await texto(await charla(w, 'hola')) === 'Aquí estoy.', 'contesta la última IA que queda');
  ok(cuenta.copias + cuenta.internet <= 30, 'y sobran llamadas: ' + (cuenta.copias + cuenta.internet) + ' de 50'); ok((await fila("SELECT SUM(fallos) f FROM consumo WHERE mente IN ('groq', 'cerebras')")).f === 2, 'los fallos se siguen anotando');

  titulo('Respuestas que se perdían o salían repetidas');
  w = await despertar(); const larga = '<pensamiento>pienso</pensamiento>\nUna respuesta larguísima, con ñ y acentos. '.padEnd(45000, 'más texto '); IA = () => larga; let r = await texto(await charla(w, 'hola', { chat: 'larga' }));
  ok(await hasta(() => guardado('larga')) === r.replace(/<pensamiento>.*?<\/pensamiento>/, '').trim(), 'una respuesta de 45.000 letras se guarda idéntica a la que recibió la app');
  IA = () => 'Texto que sigue llegando. '.repeat(12); pasos = 5; { const x = await charla(w, 'hola', { chat: 'corte' }), l = x.body.getReader(); await l.read(); await l.cancel(); } ok(await hasta(() => guardado('corte')) === 'Texto que sigue llegando. '.repeat(12).trim(), 'si el teléfono se desconecta, la respuesta queda completa');
  pasos = 0; romper = 5; r = await texto(await charla(w, 'hola', { chat: 'rota' })); romper = 0; ok(/La IA se cortó a la mitad/.test(r) && await hasta(() => guardado('rota')) === r.trim(), 'si la IA se corta, se avisa y se guarda lo que llegó');
  const cortada = 'INICIO ' + 'relleno '.repeat(900) + 'AQUI-QUEDE'; IA = () => 'ok'; cero(); await texto(await charla(w, 'sigue', { historial: [{ rol: 'yo', texto: 'escribe' }, { rol: 'bod', texto: cortada }] })); ok(JSON.stringify(pedidos.at(-1).messages).includes('AQUI-QUEDE'), '«sigue» ve dónde quedó la respuesta cortada');

  titulo('Tamaño del pedido: Groq no acepta más de 25.000 letras y quedaba fuera siempre');
  const largo = () => pedidos.at(-1).messages.reduce((s, m) => s + m.content.length, 0), instrucciones = () => pedidos.at(-1).messages[0].content;
  cero(); await texto(await charla(w, '¿me explicas qué es un servidor?')); ok(pedidos.at(-1).quien === 'groq' && largo() < 25000, 'charla normal: ' + largo() + ' letras, contesta Groq');
  ok(/correo:buscar is:unread/.test(instrucciones()) && /```gpt:\n/.test(instrucciones()) && /imagen:foto/.test(instrucciones()) && /archivo:C:/.test(instrucciones()), 'todas las herramientas siguen a mano');
  await texto(await charla(w, '¿tengo correos nuevos?')); ok(/correo:responder ID/.test(instrucciones()), 'si se habla de correos, van sus instrucciones completas');
  await texto(await charla(w, 'hazme un logo')); ok(/Three\.js/.test(instrucciones()), 'si se habla de logos, van las de imágenes');

  titulo('GROW: otros dueños de negocio no deben ver nada de Matías');
  await cD1.execute("INSERT INTO memorias (texto, tipo, fuente, creado) VALUES ('SECRETO de Matías sobre la caja', 'enseñado', '', 1)"); await texto(await charla(w, 'hablemos', { chat: 'mio' })); cero(); IA = () => 'Eso se hace en Inventario.';
  let g = await pedir(w, '/chat', { chat: 'nova', mensaje: '(Escribo desde la app Nova, en RD$) agrega 2 libras de arroz a la caja' }); ok(g.headers.get('Content-Type').includes('event-stream') && await texto(g) === 'Eso se hace en Inventario.', 'GROW recibe la respuesta como la espera');
  const visto = JSON.stringify(pedidos.map(p => p.messages)); ok(!/SECRETO|Matías|CUENTA DE GOOGLE|LAPTOP|archivo:/.test(visto) && /agrega 2 libras/.test(visto), 'a la IA no le llega nada privado'); ok(/Nunca digas que algo quedó hecho/.test(visto), 'y sabe que desde ahí no puede hacer cosas');
  ok((await fila("SELECT valor FROM ajustes WHERE clave = 'chat_actual'")).valor === 'mio', 'la charla de GROW no se mete en la app de Matías');
  cero(); await texto(await pedir(w, '/chat', { chat: 'nova', mensaje: '(Escribo desde la app Nova, en RD$) hazme una página web' })); ok(pedidos.length === 1, 'pedir una página desde GROW no gasta 10 llamadas de IA');

  titulo('Páginas: la mitad de abajo salía sin estilos y con botones muertos');
  const html = `<!DOCTYPE html><html lang="es"><head><title>Barbería</title><link rel="stylesheet" href="styles.css"><script src="app.js" defer></script></head><body><header class="cab"><a class="btn" href="#citas">Reservar</a></header>${Array.from({ length: 40 }, (_, i) => `<section class="s${i} bloque" id="sec-${i}">\n<h2 class="t${i}">Título ${i}</h2>\n${'<p>Texto de la sección número tal.</p>\n'.repeat(10)}</section>`).join('\n')}<section id="citas" class="citas-final"><form class="form-citas" id="form-citas"><button class="btn-enviar" type="submit">Enviar</button></form></section></body></html>`;
  const partes = u => (/PLAN de la página/.test(u) ? 'plan' : /SOLO el archivo index/.test(u) ? 'html' : (u.match(/SOLO (styles|componentes|responsive|app|modulos)\./) || [])[1]), css = '.a{color:red}\n'.repeat(700), js = 'function f(){ return 1; }\n'.repeat(300); let falla = '', veces = 99;
  IA = m => { const p = partes(m.messages.at(-1).content); return p === falla && veces-- > 0 ? { falla: 429 } : p === 'plan' ? 'El plan.' : '```x\n' + (p === 'html' ? html : /app|modulos/.test(p) ? js : css) + '\n```'; };
  const archivos = t => [...t.matchAll(/```archivo: ([^\n]+)\n([\s\S]*?)\n```/g)].map(m => [m[1].split('/').pop(), m[2]]);
  w = await despertar(); cero(); r = await texto(await charla(w, 'hazme una página web con angular para mi barbería', { chat: 'web' })); let l = archivos(r); ok(/✅ \*\*Listo/.test(r) && l.length === 6, 'salen los 6 archivos'); ok(await hasta(() => guardado('web')) === r.trim(), 'y la página queda guardada');
  for (const p of ['styles', 'componentes', 'responsive', 'app', 'modulos']) { const u = pedidos.find(x => partes(x.messages.at(-1).content) === p).messages.at(-1).content; ok(clasesDe(html).every(c => u.includes(c)) && idsDe(html).every(c => u.includes(c)), p + ': ve toda la página'); }
  falla = 'responsive'; w = await despertar(); r = await texto(await charla(w, 'hazme una página web con angular para mi barbería', { chat: 'web2' })); l = archivos(r); ok(l.length === 5 && /quedó a medias/.test(r) && /no salió responsive\.css/.test(r), 'si una parte falla se entrega lo demás y se dice cuál falta'); ok(!l[0][1].includes('responsive.css'), 'sin enlaces a archivos que no existen');

  falla = 'styles'; veces = 3; w = await despertar(); r = await texto(await charla(w, 'hazme una página web con angular para mi barbería', { chat: 'web3' })); ok(/llegaron a su límite por minuto/.test(r) && /✅ \*\*Listo/.test(r) && archivos(r).length === 6, 'si las IA solo descansan un minuto, espera y termina la página completa');

  titulo('Taller: entrevista, creación, revisión y cambios');
  const ult = m => m.messages.at(-1).content, fichaIA = { negocio: 'Barbería El Fígaro', tipo: 'barbería', ofrece: [{ nombre: 'Corte', precio: 'RD$500' }], ciudad: 'Santiago', whatsapp: '809-555-1234', horario: 'Lunes a sábado de 9 a 7' };
  const planIA = { negocio: 'Barbería El Fígaro', estilo: 'fuerte', whatsapp: '56987654321', colores: { fondo: '#ffffff', texto: '#111111', primario: '#8a2b1f', acento: '#2c5f4a' }, fotos: [{ id: 'portada', que: 'barber cutting hair' }], secciones: [{ tipo: 'portada', variante: 'foto', foto: 'portada', titulo: 'Tu corte en Santiago', texto: 'Cortes en Santiago, con cita por WhatsApp.' }, { tipo: 'catalogo', id: 'servicios', items: [{ nombre: 'Corte', precio: 'RD$750' }] }, { tipo: 'nosotros', titulo: 'La casa', parrafos: ['Una barbería de barrio.'] }, { tipo: 'ubicacion', titulo: 'Dónde estamos' }, { tipo: 'contacto', titulo: 'Reserva' }] };
  IA = m => (/Llenas una ficha/.test(m.messages[0].content) ? JSON.stringify(/809/.test(ult(m)) ? fichaIA : { tipo: 'barbería' }) : /editas una página/.test(m.messages[0].content) ? JSON.stringify({ resumen: 'Cambié el color', colores: { primario: '#0b5d3b' } }) : /director de arte/.test(m.messages[0].content) ? JSON.stringify(planIA) : 'Charla normal.');
  w = await despertar(); const T = (m, o = {}) => charla(w, m, { chat: 'taller', ...o }).then(texto); r = await T('hazme una página web para mi barbería'); ok(/se llama el negocio/.test(r) && /WhatsApp/.test(r) && !/archivo:/.test(r), 'primero pregunta lo que falta'); ok(await hasta(() => guardado('taller')) === r, 'la pregunta queda guardada');
  ok(await T('¿qué hora es en Madrid?') === 'Charla normal.', 'una pregunta aparte se contesta normal');
  r = await T('Barbería El Fígaro en Santiago, corte RD$500, 809-555-1234, lunes a sábado de 9 a 7'); l = archivos(r); const ind = l.find(x => x[0] === 'index.html')?.[1] || '', marca1 = l.find(x => x[0] === 'marca.css')?.[1] || ''; ok(/✅ \*\*Lista/.test(r) && l.length === 5, 'con los datos crea la página: ' + l.map(x => x[0]));
  ok(ind.includes('wa.me/18095551234') && ind.includes('RD$500') && !/569876|RD\$750/.test(ind), 'con sus datos, no los de la IA'); ok(ind.includes('images.unsplash.com'), 'con foto libre del giro');
  r = await T('cambia el color a verde'); l = archivos(r); ok(/Cambié el color/.test(r) && l.find(x => x[0] === 'marca.css')[1].includes('#0b5d3b'), 'cambia solo el color'); ok(l.find(x => x[0] === 'index.html')[1].split('<main')[1] === ind.split('<main')[1], 'el resto de la página queda igual');
  r = await T('deshaz'); ok(/quedó como antes/.test(r) && archivos(r).find(x => x[0] === 'marca.css')[1] === marca1 && !marca1.includes('#0b5d3b'), 'deshaz vuelve a la anterior');
  titulo('Editor: textos, colores, fotos y versiones');
  const E = async (c, clave = 'maestra') => { const x = await pedir(w, '/sitio', { chat: 'taller', ...c }, clave); return { s: x.status, ...(await x.json()) }; }, idx = x => x.archivos.find(a => /index\.html$/.test(a.ruta)).contenido;
  let e = await E({ accion: 'ver', cambios: { textos: { negocio: 'Barbería <b>Nueva</b>', 'secciones.1.items.0.precio': 'RD$600', carpeta: '../../x', 'secciones.0.id': 'x' } } }); ok(idx(e).includes('Barbería &lt;b&gt;Nueva') && idx(e).includes('RD$600') && !e.archivos[0].ruta.includes('..'), 'la vista previa cambia solo lo permitido y sin código metido');
  e = await E({ accion: 'guardar', cambios: { textos: { 'secciones.1.items.0.precio': 'RD$600', negocio: 'Barbería Nueva' }, colores: { primario: '#114488', fondo: 'url(x)' } } }); ok(e.s === 200 && e.versiones.length >= 4 && idx(e).includes('RD$600') && await hasta(() => guardado('taller')) === e.texto.trim(), 'guardar deja versión y mensaje'); const conf = e.version;
  ok((await E({ accion: 'guardar', version: conf - 1, cambios: { textos: { negocio: 'Otra' } } })).s === 409, 'no pisa cambios hechos en otro aparato'); ok(/completo/.test((await E({ accion: 'guardar', cambios: { textos: { whatsapp: '55' } } })).error), 'teléfono a medias: lo dice'); ok((await E({ accion: 'ver' }, 'mala')).s === 401, 'sin clave no entra');
  const foto = d => pedir(w, '/sitio/foto', { datos: d }), jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, ...Array(40).fill(1)]).toString('base64'); ok((await foto(Buffer.from('<svg onload=alert(1)>aaaaaaaaaaaaaaa').toString('base64'))).status === 400, 'un archivo que no es foto no pasa'); const fu = (await (await foto(jpg)).json()).url, x = entorno(w), fr = await w.fetch(new Request(fu), x.env, x.ctx); ok(fr.status === 200 && fr.headers.get('Content-Type') === 'image/jpeg' && (await fr.arrayBuffer()).byteLength === 44, 'la foto subida se puede ver');
  e = await E({ accion: 'guardar', cambios: { fotos: { portada: { url: fu, alt: 'Mi local' }, logo: { url: fu }, nosotros: { url: 'https://malo.com/x.jpg' } } } }); ok(idx(e).includes(fu) && idx(e).includes('Mi local') && idx(e).includes('marca__logo') && !idx(e).includes('malo.com'), 'foto y logo propios; enlaces ajenos no');
  r = await T('cambia el color a verde'); const tras = archivos(r).find(x => x[0] === 'index.html')[1]; ok(tras.includes(fu) && tras.includes('marca__logo') && tras.includes('RD$600') && tras.includes('Barbería Nueva'), 'un cambio por chat respeta lo hecho en el editor');
  e = await E({ accion: 'volver', id: conf }); ok(!idx(e).includes(fu) && idx(e).includes('RD$600'), 'vuelve a la versión elegida');
  titulo('Publicar con un enlace');
  const pag = (await import('./paginas/worker.js')).default, abrirP = (u, o) => pag.fetch(new Request(u, o), { DB: D1 });
  ok((await E({ accion: 'publicar' }, 'mala')).s === 401, 'sin clave no se publica'); ok((await E({ accion: 'publicar', version: 1 })).s === 409, 'no publica una versión vieja');
  e = await E({ accion: 'publicar' }); const enl = e.publicado.url; ok(/^https:\/\/paginas-xiom\.[^/]+\/barberia-[a-z-]+$/.test(enl), 'da el enlace: ' + enl);
  let pr = await abrirP(enl), ph = await pr.text(); ok(pr.status === 200 && ph.includes('RD$600') && ph.includes('<style>') && !/(href|src)="(css|js)\//.test(ph) && ph.includes('canonical'), 'la página sale completa en un solo archivo'); ok(ph.split('</body>').length === 2 && !/maestra|"dicho"/.test(ph), 'sin datos internos');
  ok((await abrirP(enl, { headers: { 'If-None-Match': pr.headers.get('ETag') } })).status === 304 && (await abrirP(enl, { method: 'POST' })).status === 405 && (await abrirP(enl.replace(/[^/]+$/, 'otra'))).status === 404, 'solo se puede leer');
  e = await E({ accion: 'guardar', cambios: { textos: { 'secciones.1.items.0.precio': 'RD$700' } } }); ok(e.publicado.alDia === false && !(await (await abrirP(enl)).text()).includes('RD$700'), 'un cambio guardado no sale solo');
  e = await E({ accion: 'publicar', version: e.version }); ok(e.publicado.url === enl && (await (await abrirP(enl)).text()).includes('RD$700'), 'al publicar otra vez el enlace es el mismo');
  ok(/Publicar con un enlace/.test(await T('publica mi página')), 'si lo pide por chat, le dice cómo'); e = await E({ accion: 'quitar' }); ok(e.publicado === null && (await abrirP(enl)).status === 404, 'quitar el enlace la saca de internet');
  ok(await T('gracias, cuéntame de la historia de Roma') === 'Charla normal.', 'la charla sigue normal con una página abierta');

  titulo('Estudio de la madrugada: respeta el botón de pausa');
  await cD1.execute("INSERT INTO ajustes (clave, valor) VALUES ('estudio_pausa', '1') ON CONFLICT(clave) DO UPDATE SET valor = '1'"); w = await despertar(); cero(); { const x = entorno(w); await w.scheduled({ scheduledTime: Date.parse('2026-12-27T07:00:00Z') }, x.env, x.ctx); await x.fin(); } ok(pedidos.length === 0 && cuenta.copias < 10, 'en pausa no usa la IA');
  log('Todo bien: ' + n + ' comprobaciones');
} catch (e) { log('✘ ' + (e.stack || e)); process.exitCode = 1; } finally { cD1.close(); cT.close(); }
process.exit();
