/* Arma respaldo/dist/servidor.mjs: un solo archivo con el worker, el chat del teléfono y todo lo necesario. Uso: node respaldo/construir.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const aqui = import.meta.dirname, serv = path.join(aqui, '..');
execFileSync('node', [path.join(serv, 'preparar.mjs')], { stdio: 'inherit' });
const mapa = {}; (function andar(d, rel = '') { for (const f of fs.readdirSync(d)) { const p = path.join(d, f), r = rel ? rel + '/' + f : f; fs.statSync(p).isDirectory() ? andar(p, r) : (mapa[r] = fs.readFileSync(p).toString('base64')); } })(path.join(serv, 'publico'));
fs.writeFileSync(path.join(aqui, 'assets.gen.mjs'), 'export const ACTIVOS = ' + JSON.stringify(mapa) + ';\n');
fs.mkdirSync(path.join(aqui, 'dist'), { recursive: true });
execFileSync('npx', ['--yes', 'esbuild', path.join(aqui, 'entrada.mjs'), '--bundle', '--format=esm', '--platform=neutral', '--main-fields=module,main', '--conditions=import,worker,browser', '--external:node:*', '--loader:.md=text', '--target=es2022', '--outfile=' + path.join(aqui, 'dist', 'servidor.mjs'), '--log-level=warning'], { stdio: 'inherit', shell: true });
console.log('Listo: respaldo/dist/servidor.mjs (' + Math.round(fs.statSync(path.join(aqui, 'dist', 'servidor.mjs')).size / 1024) + ' KB)');
