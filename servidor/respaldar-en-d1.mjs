/* Copia de Turso a D1 las filas de Luz que D1 aún no tiene (INSERT OR IGNORE: no pisa ni borra nada). */
import { createClient } from '@libsql/client';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { TABLAS_TURSO } from './bases.js';
const t = createClient({ url: process.env.TURSO_URL, authToken: process.env.TURSO_TOKEN });
const lit = v => v === null || v === undefined ? 'NULL' : typeof v === 'number' || typeof v === 'bigint' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const d1 = sql => JSON.parse(execFileSync('npx', ['wrangler', 'd1', 'execute', 'asistente-bod', '--remote', '--json', '--command', JSON.stringify(sql)], { encoding: 'utf8', shell: true, maxBuffer: 1 << 28 }))[0].results;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'r2d1-')); let malas = 0;
for (const tabla of TABLAS_TURSO) {
  const r = await t.execute(`SELECT * FROM ${tabla}`); if (!r.rows.length) { console.log(tabla + ': vacía'); continue; }
  const sql = r.rows.map(f => `INSERT OR IGNORE INTO ${tabla} (${r.columns.join(',')}) VALUES (${r.columns.map(c => lit(f[c])).join(',')});`).join('\n');
  const f = path.join(dir, tabla + '.sql'); fs.writeFileSync(f, sql);
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'asistente-bod', '--remote', '--file', JSON.stringify(f)], { encoding: 'utf8', shell: true, maxBuffer: 1 << 28, stdio: 'pipe' });
  const n = Number(d1(`SELECT COUNT(*) n FROM ${tabla}`)[0].n); const ok = n >= r.rows.length; if (!ok) malas++;
  console.log(`${tabla}: Turso ${r.rows.length} → D1 ${n} ${ok ? 'OK' : 'FALTAN'}`);
}
fs.rmSync(dir, { recursive: true, force: true });
console.log(malas ? malas + ' tabla(s) no coinciden.' : 'D1 tiene todo lo de Luz.');
