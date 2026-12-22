/* XIOM.IA fuera de Cloudflare: el MISMO worker.js corriendo en Deno Deploy, Node, Fly.io, Render, etc. Es el servidor de respaldo.
   Usa SOLO Turso como base de datos (no existe D1 aquí) y no tiene la IA de Cloudflare: las otras mentes (Groq, Cerebras, Gemini…) siguen pensando.
   Variables de entorno: TURSO_URL, TURSO_TOKEN, CLAVE_BOD y las claves de las mentes (GROQ_CLAVE, GEMINI_CLAVE, …).
   Las tareas programadas (estudio de Luz, repasos) están APAGADAS por defecto para no duplicar a las del servidor principal: se encienden con RESPALDO_ACTIVO=1. */
import { createClient } from '@libsql/client/web';
import { turso } from '../turso.js';
import worker from '../worker.js';
import { ACTIVOS } from './assets.gen.mjs';

const leer = k => (globalThis.Deno ? Deno.env.get(k) : process.env[k]);
const env = {};
for (const k of ['CLAVE_BOD', 'GEMINI_CLAVE', 'GEMINI_MODELOS', 'GEMINI_VEC', 'GROQ_CLAVE', 'GROQ_MODELOS', 'OPENROUTER_CLAVE', 'OPENROUTER_MODELOS', 'OPENROUTER_VISION', 'ZAI_CLAVE', 'ZAI_MODELOS', 'CEREBRAS_CLAVE', 'CEREBRAS_MODELOS', 'DEEPSEEK_CLAVE', 'DEEPSEEK_MODELOS', 'GOOGLE_ID', 'GOOGLE_SECRETO', 'GITHUB_TOKEN', 'MODELOS', 'TURSO_URL', 'TURSO_TOKEN']) { const v = leer(k); if (v) env[k] = v; }
if (!env.TURSO_URL || !env.TURSO_TOKEN) throw new Error('Faltan TURSO_URL y TURSO_TOKEN.');
env.DB = turso(createClient({ url: env.TURSO_URL, authToken: env.TURSO_TOKEN }));
env.__bases = true; /* ya es una sola base (Turso): que el enrutador de dos bases no la duplique */
env.RESPALDO = '1';
/* Sin la IA de Cloudflare: el servidor lo trata como «sin cupo» y pasa a las demás mentes */
env.AI = { run: async () => { throw new Error('4006 daily free allocation: la IA de Cloudflare no está en el servidor de respaldo'); } };
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', css: 'text/css; charset=utf-8' };
env.ASSETS = { fetch: async req => {
  const ruta = new URL(req.url).pathname.replace(/^\/+/, ''), cuerpo = ACTIVOS[ruta] || ACTIVOS[ruta.replace(/\/$/, '') + '/index.html'];
  if (cuerpo === undefined) return new Response('No existe', { status: 404 });
  const bin = Uint8Array.from(atob(cuerpo), c => c.charCodeAt(0));
  return new Response(bin, { headers: { 'Content-Type': TIPOS[ruta.split('.').pop()] || 'application/octet-stream' } });
} };

const pendientes = new Set();
const ctx = { waitUntil: p => { const q = Promise.resolve(p).catch(e => console.log('tarea falló', e && e.message)).finally(() => pendientes.delete(q)); pendientes.add(q); }, passThroughOnException() {} };
export const atender = req => worker.fetch(req, env, ctx);

/* Tareas programadas: cada 5 minutos, solo si este servidor es el que está trabajando (RESPALDO_ACTIVO=1) */
if (leer('RESPALDO_ACTIVO') === '1') setInterval(() => { try { worker.scheduled({ scheduledTime: Date.now(), cron: '*/5 * * * *' }, env, ctx); } catch (e) { console.log('programada falló', e.message); } }, 5 * 60 * 1000);

const puerto = +(leer('PORT') || 8787);
if (globalThis.Deno) Deno.serve({ port: puerto }, atender);
else {
  const http = await import('node:http');
  http.createServer(async (rq, rs) => {
    try {
      const trozos = []; for await (const t of rq) trozos.push(t);
      const cuerpo = ['GET', 'HEAD'].includes(rq.method) ? undefined : Buffer.concat(trozos);
      const r = await atender(new Request('http://' + (rq.headers.host || 'localhost') + rq.url, { method: rq.method, headers: rq.headers, body: cuerpo }));
      rs.writeHead(r.status, Object.fromEntries(r.headers)); if (r.body) { const lector = r.body.getReader(); for (;;) { const { value, done } = await lector.read(); if (done) break; rs.write(value); } } rs.end();
    } catch (e) { rs.writeHead(500); rs.end('error'); console.log(e); }
  }).listen(puerto, () => console.log('XIOM.IA (respaldo) escuchando en el puerto ' + puerto));
}
