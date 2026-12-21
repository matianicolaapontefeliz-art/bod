import { createClient } from '@libsql/client';
import { turso } from './turso.js';
import { conBases, destinoDe, TABLAS_TURSO } from './bases.js';
import fs from 'node:fs'; import assert from 'node:assert';
import os from 'node:os'; import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bases-'));
const cD1 = createClient({ url: 'file:' + path.join(dir, 'd1.db') }), cT = createClient({ url: 'file:' + path.join(dir, 't.db') });
const d1 = turso(cD1); /* hace de «D1» en la prueba */
const env = conBases({ DB: d1, TURSO_URL: 'x', TURSO_TOKEN: 'y' }, () => cT);
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

await env.DB.prepare('CREATE TABLE IF NOT EXISTS memorias (id INTEGER PRIMARY KEY AUTOINCREMENT, texto TEXT)').run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS charlas (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT)').run();
await env.DB.prepare('CREATE INDEX IF NOT EXISTS i_charlas ON charlas(tema)').run();
const t1 = (await cT.execute("select name from sqlite_master where name in ('charlas','memorias','i_charlas')")).rows.map(r => r.name).sort();
const t2 = (await cD1.execute("select name from sqlite_master where name in ('charlas','memorias','i_charlas')")).rows.map(r => r.name).sort();
ok(t1.join() === 'charlas,i_charlas' && t2.join() === 'memorias', 'cada tabla en su base: ' + t1 + ' | ' + t2);

const r = await env.DB.prepare('INSERT INTO charlas (tema) VALUES (?1)').bind('hola').run();
ok(r.meta.last_row_id === 1 && r.meta.changes === 1, 'meta.last_row_id y changes');
await env.DB.batch([env.DB.prepare('INSERT INTO memorias (texto) VALUES (?1)').bind('a'), env.DB.prepare('INSERT INTO charlas (tema) VALUES (?1)').bind('b'), env.DB.prepare('INSERT INTO memorias (texto) VALUES (?1)').bind('c')]);
ok((await env.DB.prepare('SELECT COUNT(*) n FROM memorias').first()).n === 2, 'batch mixto: memorias en D1');
ok((await env.DB.prepare('SELECT COUNT(*) n FROM charlas').first()).n === 2, 'batch mixto: charlas en Turso');
ok((await env.DB.prepare('SELECT tema FROM charlas WHERE id = ?1').bind(2).first('tema')) === 'b', 'first(col)');
ok((await env.DB.prepare('SELECT * FROM charlas ORDER BY id').all()).results.length === 2, 'all().results');
ok((await env.DB.prepare('SELECT 1 FROM memorias WHERE id=?1').bind(99).first()) === null, 'first sin filas = null');
await env.DB.prepare('INSERT INTO charlas (tema) VALUES (?1) ON CONFLICT DO NOTHING').bind('z').run();
ok(destinoDe("INSERT INTO ajustes (clave, valor) VALUES (?1, ?2) ON CONFLICT(clave) DO UPDATE SET valor = ?2") === 'd1', 'ajustes -> d1');
ok(destinoDe('SELECT a.clase FROM apuntes a WHERE a.id IN (SELECT MAX(id) FROM apuntes GROUP BY clase)') === 'turso', 'subconsulta apuntes -> turso');
assert.throws(() => destinoDe('SELECT * FROM memorias m JOIN charlas c ON c.id = m.id'), /mezcla/); n++;
ok(conBases({ DB: d1 }).DB === d1, 'sin TURSO_URL todo sigue en D1');

/* Auditoría: ninguna consulta del código mezcla tablas de las dos bases */
let mezcla = 0, total = 0;
for (const f of ['worker.js', 'aprendizaje.js', 'examen.js', 'google.js', 'ingenieria.js']) {
  const src = fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  for (const m of src.matchAll(/(['"`])((?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|REPLACE|WITH)\b(?:(?!\1)[\s\S]){8,}?)\1/g)) { total++; try { destinoDe(m[2]); } catch (e) { mezcla++; console.log('MEZCLA', f, m[2].slice(0, 140)); } }
}
ok(total > 100 && mezcla === 0, `auditoría: ${total} consultas, ${mezcla} mezclan bases`);
console.log('Todo bien: ' + n + ' comprobaciones');
