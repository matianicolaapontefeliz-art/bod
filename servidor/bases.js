/* Dos bases de datos que se respaldan entre sí: D1 (Cloudflare) y Turso.
   • Cada tabla tiene una base PRINCIPAL y la otra es el RESPALDO (las tablas de Luz: principal Turso; todo lo demás: principal D1).
   • Cada escritura va a la principal y se COPIA en la de respaldo (espejo).
   • Si la principal falla por límite, caída o red, se usa la de respaldo sola y la app sigue funcionando.
   • Si falta TURSO_URL/TURSO_TOKEN, todo sigue en D1 como antes.
   Esta misma pieza está en la app Nova, con todoEnTurso:true (allí Turso es la principal y D1 la copia). */
import { createClient } from '@libsql/client/web';
import { turso } from './turso.js';

export const TABLAS_TURSO = new Set(['charlas', 'luz_memoria', 'apuntes', 'pruebas', 'pruebas_ap', 'repasos_ap', 'historial_ap', 'saberes', 'saber_ia', 'examenes', 'diario', 'tecnica', 'tecnica_log']);
const CONTEXTO = /\b(?:from|join|into|update|table(?:\s+if\s+not\s+exists)?|on)\s+([a-z_][a-z0-9_]*)(?![\w.])/gi;
const IGNORAR = new Set(['conflict', 'select', 'not', 'null', 'set']);
const LECTURA = /^\s*(select|with|pragma|explain|values)\b/i;
const INFRA = /exceeded|free tier|quota|rate.?limit|too many requests|blocked|temporar|unavailable|overload|timed? ?out|network|fetch failed|connection|internal error|storage operation|service|try again|reset|ECONN|ENOTFOUND/i;
const SQL_MALO = /constraint|no such (table|column|index)|syntax error|near ".*": syntax|datatype mismatch|already exists|unique|not null|too many (sql )?variables|malformed|no column named|has no column/i;
export const esInfra = e => { const m = String((e && (e.message || e.cause && e.cause.message)) || e || ''); return INFRA.test(m) && !SQL_MALO.test(m); };

export function destinoDe(sql, tablasTurso = TABLAS_TURSO) {
  let t = false, d = false;
  for (const m of sql.matchAll(CONTEXTO)) { const n = m[1].toLowerCase(); if (tablasTurso.has(n)) t = true; else if (!IGNORAR.has(n)) d = true; }
  if (t && d) throw new Error('Consulta mezcla tablas de D1 y de Turso: ' + sql.slice(0, 120));
  return t ? 'turso' : 'd1';
}

/* Estado compartido por todas las peticiones de este servidor */
export const ESTADO = { caido: { d1: 0, turso: 0 }, desfase: { d1: 0, turso: 0 }, usoRespaldo: 0, ultimoError: '' };
const PAUSA_MS = 60000;

export function conBases(env, opc = {}) {
  const { crear = createClient, ctx = null, tablasTurso = TABLAS_TURSO, todoEnTurso = false } = opc;
  if (!env.TURSO_URL || !env.TURSO_TOKEN || env.__bases) return env;
  const B = { d1: env.DB, turso: turso(crear({ url: env.TURSO_URL, authToken: env.TURSO_TOKEN })) };
  const otra = n => (n === 'd1' ? 'turso' : 'd1'), autoid = (conBases.autoid ||= {});
  const dest = sql => (todoEnTurso ? 'turso' : destinoDe(sql, tablasTurso));
  const fondo = p => { if (ctx && ctx.waitUntil) ctx.waitUntil(p); return p; };

  /* Aprende qué tablas tienen id automático (lo ve en el CREATE TABLE) para que la copia use el MISMO id */
  const verDDL = sql => { const m = sql.match(/create\s+table\s+(?:if\s+not\s+exists\s+)?([a-z_][a-z0-9_]*)\s*\(\s*([a-z_][a-z0-9_]*)\s+integer\s+primary\s+key/i); if (m) autoid[m[1].toLowerCase()] = m[2].toLowerCase(); };
  const maxParam = sql => { let k = 0; for (const m of sql.matchAll(/\?(\d+)/g)) k = Math.max(k, +m[1]); return k; };
  /* INSERT sin id → la copia lleva el id que le tocó a la principal; así las dos quedan idénticas */
  const paraCopia = (sql, args, res) => {
    const m = sql.match(/^\s*INSERT\s+(?:OR\s+\w+\s+)?INTO\s+([a-z_][a-z0-9_]*)\s*\(([^)]*)\)\s*VALUES\s*\(/i);
    const id = res && res.meta && res.meta.last_row_id;
    if (!m || !id || /\?(?!\d)/.test(sql)) return { sql, args };
    const col = autoid[m[1].toLowerCase()]; if (!col) return { sql, args };
    if (m[2].split(',').some(c => c.trim().toLowerCase() === col)) return { sql: sql.replace(/^\s*INSERT\s+(?:OR\s+\w+\s+)?INTO/i, 'INSERT OR REPLACE INTO'), args };
    const k = maxParam(sql) + 1;
    return { sql: sql.replace(/^\s*INSERT\s+(?:OR\s+\w+\s+)?INTO\s+([a-z_][a-z0-9_]*)\s*\(/i, (_, t) => `INSERT OR REPLACE INTO ${t} (${col}, `).replace(/VALUES\s*\(/i, `VALUES (?${k}, `), args: [...args, id] };
  };
  const caida = (n, e) => { ESTADO.caido[n] = Date.now() + PAUSA_MS; ESTADO.ultimoError = n + ': ' + String(e && e.message || e).slice(0, 160); };
  const marcarDesfase = n => { ESTADO.desfase[n] = Date.now(); };

  /* Copia lo escrito en `n` hacia la otra base, sin hacer esperar a nadie */
  const copias = []; /* cada una dice si quedó bien; solo las espera quien lo pide (copiasListas) */
  const espejar = (n, items, resultados) => {
    const o = otra(n); if (!items.length) return;
    if (Date.now() < ESTADO.caido[o]) { marcarDesfase(o); copias.push(false); return; }
    const lote = items.map((it, i) => paraCopia(it.sql, it.args, resultados[i]));
    copias.push(fondo((async () => { try { await B[o].batch(lote.map(x => B[o].prepare(x.sql).bind(...x.args))); return true; } catch (e) { if (esInfra(e)) caida(o, e); marcarDesfase(o); ESTADO.ultimoError = 'espejo ' + o + ': ' + String(e.message || e).slice(0, 140); return false; } })()));
  };

  /* Ejecuta una lista de sentencias (una sola o un batch) en su base principal; si falla por infraestructura, en la de respaldo */
  async function ejecutar(items, prim, soloLectura, modo, col) {
    const orden = Date.now() < ESTADO.caido[prim] ? [otra(prim), prim] : [prim, otra(prim)];
    let ultimo;
    for (const n of orden) {
      try {
        let res;
        if (modo === 'batch') res = await B[n].batch(items.map(it => n === 'd1' ? B.d1.prepare(it.sql).bind(...it.args) : it));
        else { const st = B[n].prepare(items[0].sql).bind(...items[0].args); res = [modo === 'first' ? await st.first(col) : await st[modo]()]; }
        if (n !== prim) { ESTADO.usoRespaldo++; marcarDesfase(prim); }
        if (!soloLectura) espejar(n, items, modo === 'first' ? [{}] : res);
        return modo === 'batch' ? res : res[0];
      } catch (e) { if (!esInfra(e)) throw e; caida(n, e); ultimo = e; }
    }
    throw ultimo;
  }

  const mk = (sql, args = []) => {
    verDDL(sql); const prim = dest(sql), lect = LECTURA.test(sql), it = { sql, args, prim };
    const st = { sql, args, dest: prim, bind: (...a) => mk(sql, a) };
    for (const modo of ['run', 'all', 'raw']) st[modo] = () => ejecutar([it], prim, lect, modo);
    st.first = c => ejecutar([it], prim, lect, 'first', c);
    return st;
  };
  const db = {
    /* ¿Lo último que se escribió quedó también en la otra base? Espera a las copias pendientes */
    copiasListas: async () => (await Promise.all(copias.splice(0))).every(Boolean),
    prepare: sql => mk(sql),
    async batch(lista) {
      const salida = new Array(lista.length);
      for (const prim of ['d1', 'turso']) {
        const idx = lista.map((s, i) => (s.dest === prim ? i : -1)).filter(i => i >= 0); if (!idx.length) continue;
        const items = idx.map(i => ({ sql: lista[i].sql, args: lista[i].args, prim }));
        const r = await ejecutar(items, prim, items.every(x => LECTURA.test(x.sql)), 'batch');
        idx.forEach((i, k) => { salida[i] = r[k]; });
      }
      return salida;
    },
  };
  return { ...env, DB: db, __bases: true };
}
conBases.estado = () => ({ ...ESTADO, ahora: Date.now() });
