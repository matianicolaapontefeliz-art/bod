// Arma la versión para teléfono en servidor/publico/app/ (se corre sola con «npx wrangler deploy»).
// Usa el mismo chat que el programa de escritorio (chat.html).
import fs from 'fs';
import path from 'path';
const raiz = path.resolve(import.meta.dirname, '..'), destino = path.join(import.meta.dirname, 'publico', 'app');
fs.rmSync(path.join(import.meta.dirname, 'publico'), { recursive: true, force: true });
fs.mkdirSync(path.join(destino, 'iconos'), { recursive: true });
const version = JSON.parse(fs.readFileSync(path.join(raiz, 'version.json'), 'utf8')).version;
fs.copyFileSync(path.join(raiz, 'chat.html'), path.join(destino, 'index.html'));
fs.copyFileSync(path.join(raiz, 'version.json'), path.join(destino, 'version.json'));
fs.copyFileSync(path.join(raiz, 'movil', 'manifest.webmanifest'), path.join(destino, 'manifest.webmanifest'));
fs.writeFileSync(path.join(destino, 'sw.js'), fs.readFileSync(path.join(raiz, 'movil', 'sw.js'), 'utf8').replace('__VERSION__', version));
for (const f of fs.readdirSync(path.join(raiz, 'movil', 'iconos'))) fs.copyFileSync(path.join(raiz, 'movil', 'iconos', f), path.join(destino, 'iconos', f));
/* Fotos libres (CC0) de las páginas que crea el taller */
fs.mkdirSync(path.join(destino, 'fotos'), { recursive: true });
for (const f of fs.readdirSync(path.join(import.meta.dirname, 'sitio', 'fotos'))) fs.copyFileSync(path.join(import.meta.dirname, 'sitio', 'fotos', f), path.join(destino, 'fotos', f));
fs.writeFileSync(path.join(import.meta.dirname, 'publico', '_headers'), '/app/fotos/*\n  Access-Control-Allow-Origin: *\n  Cache-Control: public, max-age=2592000\n');
/* El programa de la laptop baja de aquí el chat nuevo para actualizarse solo */
const escritorio = path.join(import.meta.dirname, 'publico', 'escritorio'); fs.mkdirSync(escritorio, { recursive: true });
for (const [de, a] of [['chat.html', 'chat.html'], ['version.json', 'version.json'], [path.join('vendor', 'qrcode.js'), 'qrcode.js']]) fs.copyFileSync(path.join(raiz, de), path.join(escritorio, a));
/* Herramientas que Bod enseña dentro del chat (se piden por GET /perceptron) */
for (const [de, a] of [['perceptron-multicapa', 'perceptron'], ['cnn', 'cnn'], ['secuencias', 'secuencias'], ['transformer', 'transformer']]) fs.copyFileSync(path.join(raiz, 'herramientas', de + '.html'), path.join(destino, a + '.html'));
console.log('App para teléfono lista (versión ' + version + ')');
