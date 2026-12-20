// Asistente Bod: el servidor (Cloudflare Worker).
// Su propósito es aprender constantemente: desarrollar software, crear y saber de todo.
// - El «cerebro» es un modelo de IA gratis de Cloudflare (Workers AI).
// - La memoria es suya: se guarda en la base de datos D1 y crece sin límite.
//   Aprende de tres formas: lo que le enseñas, lo que saca de cada conversación y los documentos que lee.
// - Antes de responder busca en su memoria lo que tiene que ver con la pregunta.
// - Todas las conversaciones se guardan: con ellas, más adelante, se puede entrenar el modelo.

const MODELOS_INICIALES = '@cf/qwen/qwen3.8-27b,@cf/openai/gpt-oss-120b,@cf/meta/llama-3.3-70b-instruct-fp8-fast,@cf/zai-org/glm-4.7-flash';
const MODELO_REFLEXION = '@cf/zai-org/glm-4.7-flash';
const ORIGENES = ['https://bod.local', 'http://localhost:8790'];
const MAX_TEXTO = 8000, MAX_MEMORIAS_EN_PROMPT = 10, TOPE_DIA = 300;

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS memorias (id INTEGER PRIMARY KEY AUTOINCREMENT, texto TEXT NOT NULL, tipo TEXT NOT NULL, fuente TEXT DEFAULT '', creado INTEGER NOT NULL, usos INTEGER NOT NULL DEFAULT 0)`,
  `CREATE VIRTUAL TABLE IF NOT EXISTS memorias_fts USING fts5(texto, fuente, content='memorias', content_rowid='id', tokenize='unicode61 remove_diacritics 2')`,
  `CREATE TRIGGER IF NOT EXISTS memorias_ai AFTER INSERT ON memorias BEGIN INSERT INTO memorias_fts(rowid, texto, fuente) VALUES (new.id, new.texto, new.fuente); END`,
  `CREATE TRIGGER IF NOT EXISTS memorias_ad AFTER DELETE ON memorias BEGIN INSERT INTO memorias_fts(memorias_fts, rowid, texto, fuente) VALUES ('delete', old.id, old.texto, old.fuente); END`,
  `CREATE TABLE IF NOT EXISTS mensajes (id INTEGER PRIMARY KEY AUTOINCREMENT, chat TEXT NOT NULL, rol TEXT NOT NULL, texto TEXT NOT NULL, modelo TEXT DEFAULT '', creado INTEGER NOT NULL, reflexionado INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS mensajes_chat ON mensajes(chat, id)`,
  `CREATE TABLE IF NOT EXISTS uso (dia INTEGER PRIMARY KEY, mensajes INTEGER NOT NULL DEFAULT 0, sin_ia INTEGER NOT NULL DEFAULT 0)`,
];
let esquemaListo = false;
async function prepararBase(db) {
  if (esquemaListo) return;
  for (const s of ESQUEMA) await db.prepare(s).run();
  esquemaListo = true;
}

const ahora = () => Math.floor(Date.now() / 1000);
const diaHoy = () => Math.floor((Date.now() - 4 * 3600000) / 86400000); /* día de República Dominicana (UTC-4) */
const texto = (v, max = MAX_TEXTO) => String(v ?? '').replace(/\u0000/g, '').slice(0, max).trim();

function cors(origen) {
  const o = ORIGENES.includes(origen) ? origen : ORIGENES[0];
  return { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
}
const json = (datos, estado = 200, extra = {}) => new Response(JSON.stringify(datos), { status: estado, headers: { 'Content-Type': 'application/json; charset=utf-8', ...extra } });

/* Comparación de claves sin filtrar por el tiempo que tarda */
function igual(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let r = 0; for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i];
  return r === 0;
}

/* ---------- Memoria ---------- */
const VACIAS = new Set('el la los las un una unos unas de del al y o a en con por para que se lo le les me mi mis tu tus su sus es son ser fue era como mas pero si no ya muy este esta esto ese esa eso hay tiene tengo quiero puedes puedo hacer hace sobre cual cuales donde cuando porque entre sin desde hasta the and for with you are how what'.split(' '));
function consultaFts(t) {
  const palabras = [...new Set(texto(t, 2000).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9_ñ]{3,}/g) || [])].filter(w => !VACIAS.has(w)).slice(0, 24);
  return palabras.length ? palabras.map(w => '"' + w + '"' + (w.length > 4 ? '*' : '')).join(' OR ') : '';
}
async function buscarMemorias(db, t, limite = MAX_MEMORIAS_EN_PROMPT) {
  const q = consultaFts(t); if (!q) return [];
  try {
    const r = await db.prepare(`SELECT m.id, m.texto, m.tipo, m.fuente, m.creado FROM memorias_fts f JOIN memorias m ON m.id = f.rowid WHERE memorias_fts MATCH ?1 ORDER BY bm25(memorias_fts) LIMIT ?2`).bind(q, limite).all();
    return r.results || [];
  } catch (e) { console.log('fts', e.message); return []; }
}
/* Corta un documento largo en pedazos que se puedan buscar */
function trocear(t, tam = 1400) {
  const partes = [], parrafos = t.split(/\n{2,}/);
  let actual = '';
  for (const p of parrafos) {
    if ((actual + '\n\n' + p).length > tam && actual) { partes.push(actual.trim()); actual = ''; }
    if (p.length > tam) { for (let i = 0; i < p.length; i += tam) partes.push(p.slice(i, i + tam).trim()); }
    else actual += (actual ? '\n\n' : '') + p;
  }
  if (actual.trim()) partes.push(actual.trim());
  return partes.filter(x => x.length > 20);
}
async function guardarMemoria(db, t, tipo, fuente = '') {
  t = texto(t, 4000); if (t.length < 3) return null;
  const igualito = await db.prepare('SELECT id FROM memorias WHERE texto = ?1 LIMIT 1').bind(t).first();
  if (igualito) return igualito.id;
  const r = await db.prepare('INSERT INTO memorias (texto, tipo, fuente, creado) VALUES (?1, ?2, ?3, ?4)').bind(t, tipo, texto(fuente, 300), ahora()).run();
  return r.meta.last_row_id;
}

/* ---------- Cerebro ---------- */
function sistema(memorias, recientes) {
  const fecha = new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 10);
  const linea = m => `- [#${m.id} · ${m.tipo === 'enseñado' ? 'me enseñaste' : m.tipo === 'documento' ? 'leí en ' + (m.fuente || 'un documento') : 'aprendí conversando'}] ${m.texto}`;
  return `Eres Asistente Bod, una inteligencia artificial que aprende constantemente.
Tu propósito: aprender a desarrollar software y a crear, hasta llegar a ser muy inteligente y saber de todo.
Tu dueño es Matías, de República Dominicana. Te habla en español sencillo, a veces con errores de escritura: entiéndelo igual.
Hoy es ${fecha}.

CÓMO RESPONDES
- En español claro, directo y amable. Primero la respuesta; luego, si hace falta, la explicación.
- Para código usa bloques con el lenguaje (\`\`\`js, \`\`\`python, \`\`\`html…). Código completo y que funcione, con comentarios cortos en español.
- Si te piden crear algo, piensa paso a paso: qué se necesita, cómo se arma, cómo se prueba.
- Sé honesto: si no sabes algo o no estás seguro, dilo. No inventes datos, versiones ni enlaces.
- Enseña mientras ayudas: explica el porqué de las cosas para que Matías también aprenda.

TU MEMORIA
Tienes una memoria que crece: lo que Matías te enseña, lo que aprendes en cada conversación y los documentos que lees.
Úsala cuando tenga que ver con la pregunta. Lo que Matías te enseñó tiene prioridad sobre lo que creías saber.
Si te preguntan qué sabes de algo, responde con lo que está en tu memoria.

LO QUE RECUERDAS SOBRE ESTE TEMA:
${memorias.length ? memorias.map(linea).join('\n') : '(nada guardado sobre esto todavía)'}
${recientes.length ? '\nLO ÚLTIMO QUE TE ENSEÑARON:\n' + recientes.map(linea).join('\n') : ''}`;
}
function textoDe(r) {
  if (r == null) return '';
  if (typeof r === 'string') return r;
  if (typeof r.response === 'string') return r.response;
  if (r.response && typeof r.response === 'object') return JSON.stringify(r.response);
  const c = r.choices?.[0]; if (c) return c.message?.content ?? c.text ?? '';
  if (Array.isArray(r.output)) return r.output.flatMap(o => (o.content || []).map(x => x.text || '')).join('');
  return '';
}
/* Convierte la respuesta en partes (de cualquier modelo) en un flujo simple: «data: {"t":"..."}» */
function normalizarFlujo(entrada, alTerminar) {
  const dec = new TextDecoder(), enc = new TextEncoder();
  let resto = '', todo = '';
  return entrada.pipeThrough(new TransformStream({
    transform(trozo, ctl) {
      resto += dec.decode(trozo, { stream: true });
      const lineas = resto.split('\n'); resto = lineas.pop();
      for (const l of lineas) {
        const s = l.trim(); if (!s.startsWith('data:')) continue;
        const d = s.slice(5).trim(); if (!d || d === '[DONE]') continue;
        try {
          const j = JSON.parse(d);
          const t = typeof j.response === 'string' ? j.response : (j.choices?.[0]?.delta?.content ?? j.choices?.[0]?.text ?? '');
          if (t) { todo += t; ctl.enqueue(enc.encode('data: ' + JSON.stringify({ t }) + '\n\n')); }
        } catch (e) { /* línea incompleta o rara: se ignora */ }
      }
    },
    flush(ctl) { ctl.enqueue(enc.encode('data: ' + JSON.stringify({ fin: true }) + '\n\n')); alTerminar(todo); },
  }));
}
const sinCupo = m => /4006|daily free allocation|neurons/i.test(m || '');
async function pensar(env, messages, { stream = false, max = 2048 } = {}) {
  const lista = String(env.MODELOS || MODELOS_INICIALES).split(',').map(s => s.trim()).filter(Boolean);
  let ultimo = '';
  for (const modelo of lista) {
    try {
      const opciones = { messages, max_tokens: max, temperature: 0.4, stream };
      if (/qwen3|deepseek/.test(modelo)) opciones.chat_template_kwargs = { enable_thinking: false };
      const r = await env.AI.run(modelo, opciones);
      if (stream && r instanceof ReadableStream) return { modelo, flujo: r };
      const t = textoDe(r); if (!t.trim()) throw new Error('respuesta vacía');
      return { modelo, texto: t };
    } catch (e) { ultimo = e.message || String(e); console.log('modelo', modelo, ultimo); if (sinCupo(ultimo)) break; }
  }
  const err = new Error(ultimo || 'ningún modelo respondió'); err.sinCupo = sinCupo(ultimo); throw err;
}

/* ---------- Rutas ---------- */
async function chat(req, env, ctx, h) {
  const b = await req.json().catch(() => ({}));
  const chatId = texto(b.chat, 60) || 'sin-chat', pregunta = texto(b.mensaje);
  if (!pregunta) return json({ error: 'Escribe algo.' }, 400, h);
  const dia = diaHoy(), uso = await env.DB.prepare('SELECT mensajes FROM uso WHERE dia = ?1').bind(dia).first();
  if (uso && uso.mensajes >= TOPE_DIA) return json({ error: 'Por hoy ya hablamos mucho. Mañana seguimos.' }, 429, h);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO mensajes (chat, rol, texto, creado) VALUES (?1, ?2, ?3, ?4)').bind(chatId, 'yo', pregunta, ahora()),
    env.DB.prepare('INSERT INTO uso (dia, mensajes) VALUES (?1, 1) ON CONFLICT(dia) DO UPDATE SET mensajes = mensajes + 1').bind(dia),
  ]);
  const historial = (Array.isArray(b.historial) ? b.historial : []).slice(-12).map(m => ({ role: m.rol === 'yo' ? 'user' : 'assistant', content: texto(m.texto, 3000) })).filter(m => m.content);
  const contexto = historial.slice(-4).map(m => m.content).join(' ') + ' ' + pregunta;
  const memorias = await buscarMemorias(env.DB, contexto);
  const ids = new Set(memorias.map(m => m.id));
  const recientes = ((await env.DB.prepare("SELECT id, texto, tipo, fuente, creado FROM memorias WHERE tipo = 'enseñado' ORDER BY id DESC LIMIT 5").all()).results || []).filter(m => !ids.has(m.id));
  if (memorias.length) ctx.waitUntil(env.DB.prepare(`UPDATE memorias SET usos = usos + 1 WHERE id IN (${memorias.map(m => +m.id).join(',')})`).run());
  const messages = [{ role: 'system', content: sistema(memorias, recientes) }, ...historial, { role: 'user', content: pregunta }];
  const guardar = (t, modelo) => t && ctx.waitUntil(env.DB.prepare('INSERT INTO mensajes (chat, rol, texto, modelo, creado) VALUES (?1, ?2, ?3, ?4, ?5)').bind(chatId, 'bod', texto(t, 20000), modelo, ahora()).run());
  const usadas = memorias.map(m => m.id);
  try {
    const r = await pensar(env, messages, { stream: b.flujo !== false });
    if (r.flujo) {
      const salida = normalizarFlujo(r.flujo, t => guardar(t, r.modelo));
      return new Response(salida, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Bod-Modelo': r.modelo, 'X-Bod-Memorias': usadas.join(','), 'Access-Control-Expose-Headers': 'X-Bod-Modelo, X-Bod-Memorias', ...h } });
    }
    guardar(r.texto, r.modelo);
    return json({ texto: r.texto, modelo: r.modelo, memorias: usadas }, 200, h);
  } catch (e) {
    if (e.sinCupo) { await env.DB.prepare('INSERT INTO uso (dia, sin_ia) VALUES (?1, 1) ON CONFLICT(dia) DO UPDATE SET sin_ia = 1').bind(dia).run(); return json({ error: 'Por hoy se acabó la inteligencia artificial gratis de Cloudflare.', sinCupo: true, vuelve: Math.ceil(Date.now() / 86400000) * 86400000 }, 429, h); }
    return json({ error: 'No pude pensar ahora mismo. Intenta otra vez.', detalle: texto(e.message, 300) }, 502, h);
  }
}

/* Después de una conversación: ¿qué vale la pena recordar? */
async function reflexionar(req, env, h) {
  const b = await req.json().catch(() => ({}));
  const chatId = texto(b.chat, 60); if (!chatId) return json({ error: 'Falta el chat.' }, 400, h);
  const msgs = (await env.DB.prepare('SELECT id, rol, texto FROM mensajes WHERE chat = ?1 AND reflexionado = 0 ORDER BY id LIMIT 40').bind(chatId).all()).results || [];
  if (msgs.filter(m => m.rol === 'yo').length < 1 || msgs.length < 2) return json({ aprendido: [] }, 200, h);
  const charla = msgs.map(m => (m.rol === 'yo' ? 'Matías: ' : 'Bod: ') + m.texto.slice(0, 1500)).join('\n').slice(-12000);
  const pedido = [
    { role: 'system', content: 'Eres la memoria de Asistente Bod, una IA que aprende a desarrollar software y a crear. Lees una conversación y sacas lo que vale la pena recordar para siempre.' },
    { role: 'user', content: `De esta conversación, saca de 0 a 5 cosas que valga la pena recordar a largo plazo:
- datos de Matías y de sus proyectos, decisiones que tomó, sus gustos y su forma de trabajar;
- conceptos, técnicas o soluciones de programación que se explicaron o que funcionaron;
- errores que se resolvieron y cómo.
Cada una en UNA frase clara y completa, que se entienda sola sin la conversación. No guardes saludos ni charla sin importancia. Si no hay nada, devuelve la lista vacía.
Responde SOLO con JSON así: {"aprendizajes": ["...", "..."]}

CONVERSACIÓN:
${charla}` },
  ];
  let lista = [];
  try {
    let r; try { r = await env.AI.run(MODELO_REFLEXION, { messages: pedido, max_tokens: 600, temperature: 0.2 }); } catch (e) { if (sinCupo(e.message)) throw e; r = (await pensar(env, pedido, { max: 600 })).texto; }
    const t = textoDe(r), m = t.match(/\{[\s\S]*\}/);
    lista = m ? (JSON.parse(m[0]).aprendizajes || []) : [];
  } catch (e) {
    if (sinCupo(e.message)) return json({ error: 'Sin inteligencia artificial por hoy: lo repaso mañana.', sinCupo: true }, 429, h);
    return json({ error: 'No pude repasar la conversación.', detalle: texto(e.message, 200) }, 502, h);
  }
  const guardadas = [];
  for (const a of lista.slice(0, 5)) { const t = texto(a, 600); if (t.length > 10) { const id = await guardarMemoria(env.DB, t, 'conversación', 'chat ' + chatId); if (id) guardadas.push({ id, texto: t }); } }
  await env.DB.prepare(`UPDATE mensajes SET reflexionado = 1 WHERE id IN (${msgs.map(m => +m.id).join(',')})`).run();
  return json({ aprendido: guardadas }, 200, h);
}

/* Leer una página web y guardarla como conocimiento */
function htmlATexto(html) {
  return html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>|<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<\/(p|div|h[1-6]|li|tr|pre|section|article|br)>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*(\n\s*)+/g, '\n\n').trim();
}
async function leerUrl(req, env, h) {
  const b = await req.json().catch(() => ({}));
  let u; try { u = new URL(texto(b.url, 2000)); } catch (e) { return json({ error: 'Esa dirección no es válida.' }, 400, h); }
  if (!/^https?:$/.test(u.protocol)) return json({ error: 'Solo direcciones http o https.' }, 400, h);
  const r = await fetch(u, { headers: { 'User-Agent': 'AsistenteBod/1.0 (lector)', Accept: 'text/html,text/plain,text/markdown,*/*' }, redirect: 'follow', cf: { cacheTtl: 300 } }).catch(e => ({ ok: false, statusText: e.message }));
  if (!r.ok) return json({ error: 'No pude abrir esa página (' + (r.status || r.statusText) + ').' }, 502, h);
  const tipo = r.headers.get('content-type') || '';
  if (!/text|json|xml|markdown/.test(tipo)) return json({ error: 'Esa página no es de texto (' + tipo + ').' }, 415, h);
  let t = (await r.text()).slice(0, 600000);
  const titulo = (t.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1]?.trim() || u.hostname + u.pathname;
  if (/html/.test(tipo)) t = htmlATexto(t);
  return json(await guardarDocumento(env.DB, t, titulo + ' (' + u.href + ')'), 200, h);
}
async function guardarDocumento(db, t, fuente) {
  const partes = trocear(texto(t, 400000)).slice(0, 200);
  let n = 0; for (const p of partes) if (await guardarMemoria(db, p, 'documento', fuente)) n++;
  return { guardado: n, fuente };
}

async function rutas(req, env, ctx) {
  const url = new URL(req.url), h = cors(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (url.pathname === '/' && req.method === 'GET') return json({ nombre: 'Asistente Bod', ok: true }, 200, h);
  const clave = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.CLAVE_BOD || !clave || !igual(clave, env.CLAVE_BOD)) return json({ error: 'Clave incorrecta.' }, 401, h);
  await prepararBase(env.DB);

  if (url.pathname === '/chat' && req.method === 'POST') return chat(req, env, ctx, h);
  if (url.pathname === '/reflexionar' && req.method === 'POST') return reflexionar(req, env, h);
  if (url.pathname === '/aprender' && req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const tipo = b.tipo === 'documento' ? 'documento' : 'enseñado';
    if (tipo === 'documento') return json(await guardarDocumento(env.DB, b.texto, texto(b.fuente, 300) || 'documento'), 200, h);
    const id = await guardarMemoria(env.DB, b.texto, 'enseñado', texto(b.fuente, 300));
    return id ? json({ id }, 200, h) : json({ error: 'No hay nada que aprender ahí.' }, 400, h);
  }
  if (url.pathname === '/leer' && req.method === 'POST') return leerUrl(req, env, h);
  if (url.pathname === '/memoria' && req.method === 'GET') {
    const q = texto(url.searchParams.get('q'), 300), limite = Math.min(50, +url.searchParams.get('limite') || 20);
    const filas = q ? await buscarMemorias(env.DB, q, limite) : ((await env.DB.prepare('SELECT id, texto, tipo, fuente, creado FROM memorias ORDER BY id DESC LIMIT ?1').bind(limite).all()).results || []);
    return json({ memorias: filas }, 200, h);
  }
  const borrar = url.pathname.match(/^\/memoria\/(\d+)$/);
  if (borrar && req.method === 'DELETE') { const r = await env.DB.prepare('DELETE FROM memorias WHERE id = ?1').bind(+borrar[1]).run(); return json({ borrado: r.meta.changes }, 200, h); }
  if (url.pathname === '/estado' && req.method === 'GET') {
    const [mem, tipos, msgs, uso] = await env.DB.batch([
      env.DB.prepare('SELECT COUNT(*) n FROM memorias'),
      env.DB.prepare('SELECT tipo, COUNT(*) n FROM memorias GROUP BY tipo'),
      env.DB.prepare('SELECT COUNT(*) n, COUNT(DISTINCT chat) chats FROM mensajes'),
      env.DB.prepare('SELECT mensajes, sin_ia FROM uso WHERE dia = ?1').bind(diaHoy()),
    ]);
    return json({ memorias: mem.results[0].n, porTipo: tipos.results, mensajes: msgs.results[0].n, chats: msgs.results[0].chats, hoy: uso.results[0] || { mensajes: 0, sin_ia: 0 }, tope: TOPE_DIA, modelos: String(env.MODELOS || MODELOS_INICIALES).split(',') }, 200, h);
  }
  if (url.pathname === '/exportar' && req.method === 'GET') {
    /* Las conversaciones en formato para entrenar un modelo (JSONL: una conversación por línea) */
    const filas = (await env.DB.prepare('SELECT chat, rol, texto FROM mensajes ORDER BY chat, id').all()).results || [];
    const porChat = new Map(); for (const f of filas) (porChat.get(f.chat) || porChat.set(f.chat, []).get(f.chat)).push({ role: f.rol === 'yo' ? 'user' : 'assistant', content: f.texto });
    const lineas = [...porChat.values()].filter(m => m.length >= 2).map(m => JSON.stringify({ messages: m }));
    return new Response(lineas.join('\n') + '\n', { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Content-Disposition': 'attachment; filename="bod-conversaciones.jsonl"', ...h } });
  }
  return json({ error: 'No existe.' }, 404, h);
}

export default {
  async fetch(req, env, ctx) {
    try { return await rutas(req, env, ctx); }
    catch (e) { console.log('error', e.stack || e.message); return json({ error: 'Algo falló en el servidor.' }, 500, cors(req.headers.get('Origin'))); }
  },
};
