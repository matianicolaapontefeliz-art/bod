/* Copia las tablas de Luz de D1 a Turso y compara los números de filas. NO borra nada de D1.
   Uso (después de las 8:00 p. m. y con las claves de Turso en variables de entorno):
     $env:TURSO_URL='libsql://...'; $env:TURSO_TOKEN='...'; node migrar-a-turso.mjs
   Antes hay que haber abierto el servidor una vez con las claves puestas, para que cree las tablas en Turso. */
import { createClient } from '@libsql/client';
import { execFileSync } from 'node:child_process';
import { TABLAS_TURSO } from './bases.js';
const t = createClient({ url: process.env.TURSO_URL, authToken: process.env.TURSO_TOKEN });
const d1 = sql => JSON.parse(execFileSync('npx', ['wrangler', 'd1', 'execute', 'asistente-bod', '--remote', '--json', '--command', JSON.stringify(sql)], { encoding: 'utf8', shell: true, maxBuffer: 1 << 28 }))[0].results;
let malas = 0;
for (const tabla of TABLAS_TURSO) {
  let filas; try { filas = d1(`SELECT * FROM ${tabla}`); } catch (e) { const msg = String((e.stderr || '') + (e.stdout || '') + e.message); if (/no such table/i.test(msg)) { console.log(tabla + ': no existe en D1 (vacía), la salto'); continue; } console.log(tabla + ': NO PUDE LEER D1 → ' + msg.split('\n').find(l => /ERROR|error/.test(l))); malas++; continue; }
  await t.execute(`DELETE FROM ${tabla}`);
  for (let i = 0; i < filas.length; i += 50) {
    const lote = filas.slice(i, i + 50);
    await t.batch(lote.map(f => { const c = Object.keys(f); return { sql: `INSERT OR REPLACE INTO ${tabla} (${c.join(',')}) VALUES (${c.map((_, k) => '?' + (k + 1)).join(',')})`, args: c.map(k => f[k]) }; }), 'write');
  }
  const n = Number((await t.execute(`SELECT COUNT(*) n FROM ${tabla}`)).rows[0].n);
  console.log(`${tabla}: D1 ${filas.length} → Turso ${n} ${n === filas.length ? 'OK' : 'NO COINCIDE'}`); if (n !== filas.length) malas++;
}
console.log(malas ? `${malas} tabla(s) no coinciden: NO cambies al servidor todavía.` : 'Todas coinciden.');
