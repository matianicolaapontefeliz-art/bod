/* Copia a Turso las tablas de D1 que Turso aún no tiene (todo lo que NO es de Luz) para que Turso sea un respaldo completo.
   Usa INSERT OR IGNORE: no pisa ni borra nada, ni en D1 ni en Turso. Compara filas al final.
   Uso: variables TURSO_URL y TURSO_TOKEN cargadas, y haber abierto el servidor una vez (crea el esquema en Turso). */
import { createClient } from '@libsql/client';
import { execFileSync } from 'node:child_process';
import { TABLAS_TURSO } from './bases.js';
const t = createClient({ url: process.env.TURSO_URL, authToken: process.env.TURSO_TOKEN });
const d1 = sql => JSON.parse(execFileSync('npx', ['wrangler', 'd1', 'execute', 'asistente-bod', '--remote', '--json', '--command', JSON.stringify(sql)], { encoding: 'utf8', shell: true, maxBuffer: 1 << 29 }))[0].results;
const nombres = d1("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name NOT LIKE 'memorias_fts%' ORDER BY name").map(r => r.name);
let malas = 0;
for (const tabla of nombres) {
  const filas = d1(`SELECT * FROM ${tabla}`);
  const antes = Number((await t.execute(`SELECT COUNT(*) n FROM ${tabla}`)).rows[0].n);
  for (let i = 0; i < filas.length; i += 25) {
    const lote = filas.slice(i, i + 25);
    await t.batch(lote.map(f => { const c = Object.keys(f); return { sql: `INSERT OR IGNORE INTO ${tabla} (${c.join(',')}) VALUES (${c.map((_, k) => '?' + (k + 1)).join(',')})`, args: c.map(k => f[k]) }; }), 'write');
  }
  const n = Number((await t.execute(`SELECT COUNT(*) n FROM ${tabla}`)).rows[0].n);
  const ok = n >= filas.length; if (!ok) malas++;
  console.log(`${tabla}${TABLAS_TURSO.has(tabla) ? ' (Luz)' : ''}: D1 ${filas.length} → Turso ${n} (antes ${antes}) ${ok ? 'OK' : 'FALTAN'}`);
}
try { const f = Number((await t.execute("SELECT COUNT(*) n FROM memorias_fts WHERE memorias_fts MATCH 'a OR e OR o'")).rows[0].n); console.log('búsqueda de texto (FTS) en Turso responde, coincidencias:', f); } catch (e) { console.log('FTS en Turso: ' + e.message.slice(0, 100)); malas++; }
console.log(malas ? malas + ' problema(s): no des por listo el respaldo.' : 'Respaldo completo: todas las tablas coinciden.');
