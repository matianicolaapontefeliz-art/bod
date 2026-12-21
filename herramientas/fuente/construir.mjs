// Arma las páginas de redes neuronales: cada plantilla (fuente/*.html) recibe el estilo y el núcleo (mini-Keras + datos).
//   node herramientas/fuente/construir.mjs
import fs from 'fs'; import path from 'path';
const aqui = import.meta.dirname, salida = path.resolve(aqui, '..');
const estilo = fs.readFileSync(path.join(aqui, 'estilo.css'), 'utf8');
const nucleo = fs.readFileSync(path.join(aqui, 'nucleo.js'), 'utf8').split('\n').filter(l => !/^if \(typeof module/.test(l)).join('\n');
for (const f of fs.readdirSync(aqui).filter(f => f.endsWith('.html'))) {
  const h = fs.readFileSync(path.join(aqui, f), 'utf8').replace('/*@ESTILO@*/', () => estilo).replace('/*@NUCLEO@*/', () => nucleo);
  fs.writeFileSync(path.join(salida, f), h); console.log(f, h.length, 'letras');
}
