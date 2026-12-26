import { createClient } from '@libsql/client';
import { turso } from './turso.js';
import { conBases, destinoDe, esInfra, ESTADO, TABLAS_TURSO } from './bases.js';
import fs from 'node:fs'; import assert from 'node:assert'; import os from 'node:os'; import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bases-'));
const cD1 = createClient({ url: 'file:' + path.join(dir, 'd1.db') }), cT = createClient({ url: 'file:' + path.join(dir, 't.db') });
const d1real = turso(cD1); let d1Falla = false, tFalla = false;
const d1 = { prepare: sql => { const s = d1real.prepare(sql); const w = a => ({ ...s, bind: (...x) => w(x), run: () => chk() || s.bind(...a).run(), all: () => chk() || s.bind(...a).all(), first: c => chk() || s.bind(...a).first(c), raw: () => chk() || s.bind(...a).raw(), sql, args: a }); return w([]); }, batch: l => chk() || d1real.batch(l) };
const chk = () => { if (d1Falla) throw new Error("D1_ERROR: Your account has exceeded D1's free tier daily row read limit"); };
const crearT = () => new Proxy(cT, { get: (t, k) => (k === 'execute' || k === 'batch') ? (...a) => { if (tFalla) throw new Error('fetch failed: network'); return t[k](...a); } : t[k] });
const env = conBases({ DB: d1, TURSO_URL: 'x', TURSO_TOKEN: 'y' }, { crear: crearT });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const reposo = () => new Promise(r => setTimeout(r, 60));
const cuenta = async (c, t) => Number((await c.execute(`SELECT COUNT(*) n FROM ${t}`)).rows[0].n);

/* Esquema: se crea en las DOS bases */
await env.DB.prepare('CREATE TABLE IF NOT EXISTS memorias (id INTEGER PRIMARY KEY AUTOINCREMENT, texto TEXT)').run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS charlas (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT)').run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT)').run();
await reposo();
const tablas = async c => (await c.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by name")).rows.map(r => r.name).join();
ok(await tablas(cD1) === 'ajustes,charlas,memorias' && await tablas(cT) === 'ajustes,charlas,memorias', 'el esquema queda en las dos bases');

/* Escritura: principal + espejo con el MISMO id */
await env.DB.prepare('INSERT INTO memorias (texto) VALUES (?1)').bind('uno').run(); await reposo();
const r2 = await env.DB.prepare('INSERT INTO memorias (texto) VALUES (?1)').bind('dos').run(); await reposo();
ok(r2.meta.last_row_id === 2, 'id de la principal');
ok(await cuenta(cD1, 'memorias') === 2 && await cuenta(cT, 'memorias') === 2, 'espejo: 2 y 2');
ok((await cT.execute('SELECT id, texto FROM memorias ORDER BY id')).rows.map(r => r.id + r.texto).join() === '1uno,2dos', 'mismos ids en la copia');
await env.DB.prepare('INSERT INTO charlas (tema) VALUES (?1)').bind('hola').run(); await reposo();
ok(await cuenta(cT, 'charlas') === 1 && await cuenta(cD1, 'charlas') === 1, 'Luz: principal Turso con copia en D1');
await env.DB.batch([env.DB.prepare('INSERT INTO memorias (texto) VALUES (?1)').bind('tres'), env.DB.prepare('INSERT INTO charlas (tema) VALUES (?1)').bind('b'), env.DB.prepare('INSERT INTO ajustes (clave, valor) VALUES (?1, ?2) ON CONFLICT(clave) DO UPDATE SET valor = ?2').bind('k', 'v')]); await reposo();
ok(await cuenta(cT, 'memorias') === 3 && await cuenta(cD1, 'charlas') === 2 && await cuenta(cT, 'ajustes') === 1, 'batch mixto copiado');

/* Cae D1 (límite): lecturas y escrituras siguen en Turso */
d1Falla = true;
ok((await env.DB.prepare('SELECT COUNT(*) n FROM memorias').first()).n === 3, 'lectura con D1 caída: sale de Turso');
await env.DB.prepare('INSERT INTO memorias (texto) VALUES (?1)').bind('cuatro').run();
ok(await cuenta(cT, 'memorias') === 4 && await cuenta(cD1, 'memorias') === 3, 'escritura con D1 caída: queda en Turso');
ok(ESTADO.usoRespaldo > 0 && ESTADO.desfase.d1 > 0, 'queda anotado que D1 se atrasó');
/* Vuelve D1: tras la pausa se usa otra vez */
d1Falla = false; ESTADO.caido.d1 = 0; await env.DB.prepare('SELECT 1 FROM memorias LIMIT 1').first();
ok(ESTADO.caido.d1 === 0, 'D1 vuelve a usarse');

/* Cae Turso: la app sigue con D1 y anota el desfase */
tFalla = true; ESTADO.caido.turso = 0;
await env.DB.prepare('INSERT INTO ajustes (clave, valor) VALUES (?1, ?2) ON CONFLICT(clave) DO UPDATE SET valor = ?2').bind('z', '1').run(); await reposo();
ok((await cD1.execute("SELECT valor FROM ajustes WHERE clave='z'")).rows.length === 1, 'con Turso caída sigue funcionando D1');
ok(ESTADO.desfase.turso > 0, 'anota que Turso quedó atrasada');
tFalla = false;

/* copiasListas: solo dice que sí cuando TODO lo escrito quedó también en la otra base (de eso depende no volver a crear las tablas) */
ESTADO.caido.d1 = ESTADO.caido.turso = 0; await env.DB.copiasListas();
await env.DB.batch([env.DB.prepare("CREATE TABLE IF NOT EXISTS nuevas (id INTEGER PRIMARY KEY AUTOINCREMENT, texto TEXT)"), env.DB.prepare("CREATE INDEX IF NOT EXISTS i_nuevas ON nuevas(texto)")]);
ok(await env.DB.copiasListas() === true && (await tablas(cT)).includes('nuevas'), 'las tablas creadas en lote quedan en las dos bases');
tFalla = true; await env.DB.prepare('INSERT INTO nuevas (texto) VALUES (?1)').bind('a').run(); ok(await env.DB.copiasListas() === false, 'si la copia falla, lo dice');
await env.DB.prepare('INSERT INTO nuevas (texto) VALUES (?1)').bind('b').run(); ok(await env.DB.copiasListas() === false, 'y también mientras la otra base está en pausa');
tFalla = false; ESTADO.caido.turso = 0; await env.DB.prepare('INSERT INTO nuevas (texto) VALUES (?1)').bind('c').run(); ok(await env.DB.copiasListas() === true, 'al volver, dice que sí');
ok((await cT.execute('SELECT id, texto FROM nuevas')).rows.map(r => r.id + r.texto).join() === '3c', 'y la copia conserva el número de la principal');
/* Un servidor recién despertado que solo PREPARA las tablas (sin crearlas) también copia con el mismo número */
conBases.autoid = {}; const otro = conBases({ DB: d1, TURSO_URL: 'x', TURSO_TOKEN: 'y' }, { crear: crearT }); otro.DB.prepare('CREATE TABLE IF NOT EXISTS nuevas (id INTEGER PRIMARY KEY AUTOINCREMENT, texto TEXT)');
await otro.DB.prepare('INSERT INTO nuevas (texto) VALUES (?1)').bind('d').run(); await otro.DB.copiasListas();
ok((await cT.execute('SELECT id, texto FROM nuevas ORDER BY id')).rows.map(r => r.id + r.texto).join() === '3c,4d', 'recién despertado, los números siguen iguales');

/* Errores de SQL NO activan el respaldo */
let msg = ''; try { await env.DB.prepare('INSERT INTO ajustes (clave, valor) VALUES (?1, ?2)').bind('k', 'otra').run(); } catch (e) { msg = e.message; }
ok(/constraint|unique/i.test(msg) && !esInfra(new Error(msg)), 'una clave repetida es error de SQL, no de infraestructura');
ok(esInfra(new Error("Your account has exceeded D1's free tier")) && esInfra(new Error('fetch failed')) && !esInfra(new Error('no such table: x')), 'clasificación de errores');

/* Enrutado y auditoría de consultas */
ok(destinoDe('SELECT a.clase FROM apuntes a WHERE a.id IN (SELECT MAX(id) FROM apuntes GROUP BY clase)') === 'turso', 'apuntes -> turso');
assert.throws(() => destinoDe('SELECT * FROM memorias m JOIN charlas c ON c.id = m.id'), /mezcla/); n++;
ok(conBases({ DB: d1real }).DB === d1real, 'sin TURSO_URL todo sigue en D1');
let mezcla = 0, total = 0;
for (const f of ['worker.js', 'aprendizaje.js', 'examen.js', 'google.js', 'ingenieria.js']) {
  const src = fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  for (const m of src.matchAll(/(['"`])((?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|REPLACE|WITH)\b(?:(?!\1)[\s\S]){8,}?)\1/g)) { total++; try { destinoDe(m[2]); } catch (e) { mezcla++; console.log('MEZCLA', f, m[2].slice(0, 140)); } }
}
ok(total > 100 && mezcla === 0, `auditoría: ${total} consultas, ${mezcla} mezclan bases`);
console.log('Todo bien: ' + n + ' comprobaciones');
