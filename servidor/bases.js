/* Dos bases a la vez: D1 (lo principal) y Turso (todo lo que estudia Luz: es lo que más lee).
   Cada consulta va a la base de sus tablas. Si falta TURSO_URL/TURSO_TOKEN, todo sigue en D1 como antes. */
import { createClient } from '@libsql/client/web';
import { turso } from './turso.js';

export const TABLAS_TURSO = new Set(['charlas', 'luz_memoria', 'apuntes', 'pruebas', 'pruebas_ap', 'repasos_ap', 'historial_ap', 'saberes', 'saber_ia', 'examenes', 'diario', 'tecnica', 'tecnica_log']);
const CONTEXTO = /\b(?:from|join|into|update|table(?:\s+if\s+not\s+exists)?|on)\s+([a-z_][a-z0-9_]*)(?![\w.])/gi;

export function destinoDe(sql) {
  let turso = false, d1 = false;
  for (const m of sql.matchAll(CONTEXTO)) { const t = m[1].toLowerCase(); if (TABLAS_TURSO.has(t)) turso = true; else if (!['conflict', 'select', 'not', 'null', 'set'].includes(t)) d1 = true; }
  if (turso && d1) throw new Error('Consulta mezcla tablas de D1 y de Turso: ' + sql.slice(0, 120));
  return turso ? 'turso' : 'd1';
}

export function conBases(env, crear = createClient) {
  if (!env.TURSO_URL || !env.TURSO_TOKEN || env.__bases) return env;
  const t = turso(crear({ url: env.TURSO_URL, authToken: env.TURSO_TOKEN })), d1 = env.DB;
  const mk = (sql, args = []) => {
    const dest = destinoDe(sql), base = dest === 'turso' ? t : d1;
    const real = () => base.prepare(sql).bind(...args);
    return { sql, args, dest, bind: (...a) => mk(sql, a), run: () => real().run(), all: () => real().all(), first: c => real().first(c), raw: () => real().raw() };
  };
  const db = {
    prepare: sql => mk(sql),
    async batch(lista) {
      const salida = new Array(lista.length);
      for (const dest of ['d1', 'turso']) {
        const idx = lista.map((s, i) => (s.dest === dest ? i : -1)).filter(i => i >= 0);
        if (!idx.length) continue;
        const base = dest === 'turso' ? t : d1;
        const r = await base.batch(idx.map(i => dest === 'turso' ? lista[i] : d1.prepare(lista[i].sql).bind(...lista[i].args)));
        idx.forEach((i, k) => { salida[i] = r[k]; });
      }
      return salida;
    },
  };
  return { ...env, DB: db, __bases: true };
}
