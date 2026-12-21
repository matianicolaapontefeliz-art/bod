// node servidor/examen.test.mjs  — comprueba que el examen mismo no tiene errores
import { EXAMEN, extraer, numero, calificar, resumir, rutasMedidas, conjunto } from './examen.js';
import { execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
let fallos = 0; const mal = (...a) => { fallos++; console.log('✗', ...a); };
const ids = new Set(); for (const t of EXAMEN) { if (ids.has(t.id)) mal('id repetido', t.id); ids.add(t.id); }
/* 1) código: ejecutar de verdad */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ex-'));
for (const t of EXAMEN.filter(t => t.c === 'codigo')) {
  const js = /JavaScript/.test(t.p), codigo = t.p.split('\n').slice(1).join('\n'), f = path.join(tmp, t.id + (js ? '.js' : '.py'));
  fs.writeFileSync(f, codigo);
  const salida = execFileSync(js ? 'node' : (process.env.PYTHON || 'python'), [f], { encoding: 'utf8' }).trim();
  const r = calificar(t, 'RESPUESTA: ' + salida); if (!r.ok) mal(t.id, 'la salida real no pasa su propio verificador:', JSON.stringify(salida));
  if (calificar(t, 'RESPUESTA: 12345 nada').ok) mal(t.id, 'acepta basura');
}
/* 2) aritmética recalculada con código */
const esp = { c1: (18 * 245 + 7 * 610) * 0.85, c2: 37 * 48 - 129 / 3, c3: 150 / 2.5, c4: 18, c5: 12000 * (1 + 0.08 * 3), c6: 0.35 * 840 + 0.12 * 250, c7: (12 + 18 + 25 + 31 + 44) / 5, c8: [21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49].filter(n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; }).length,
  l2: 42, l3: null, l4: 5, l5: 0.05, l6: 47, d7: 9, d8: 24, d9: 34650, d10: 76, d11: 2, d12: 2, d13: 9 };
for (const [id, v] of Object.entries(esp)) { if (v === null) continue; const t = EXAMEN.find(x => x.id === id); if (!calificar(t, 'RESPUESTA: ' + String(v).replace('.', ',')).ok) mal(id, 'esperado calculado', v, 'no pasa'); if (calificar(t, 'RESPUESTA: ' + (v + 1)).ok) mal(id, 'acepta v+1'); }
if (['jueves','viernes','sábado','domingo','lunes','martes','miércoles'][(3 + 100) % 7 % 7] ) { const dias = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado']; const d = dias[(4 + 100) % 7]; if (!calificar(EXAMEN.find(x => x.id === 'l3'), 'RESPUESTA: ' + d).ok) mal('l3', 'día calculado', d); }
/* 3) respuestas buenas y malas a mano */
const casos = [
  ['l1', 'RESPUESTA: Carla', true], ['l1', 'RESPUESTA: Dani', false], ['l5', 'RESPUESTA: 0,05', true], ['l5', 'RESPUESTA: 0,10', false], ['l5', 'RESPUESTA: 5 centavos', true],
  ['l7', 'RESPUESTA: segundo', true], ['l7', 'RESPUESTA: primero', false], ['l8', 'RESPUESTA: Sí', true], ['l8', 'RESPUESTA: No', false],
  ['i1', 'RESPUESTA: azul profundo cubre olas', true], ['i1', 'RESPUESTA: azul, profundo cubre olas', false], ['i1', 'RESPUESTA: azul profundo', false],
  ['i2', 'RESPUESTA: {"nombre":"Ana","edad":30}', true], ['i2', 'RESPUESTA: ```json\n{"nombre":"Ana","edad":"30"}\n```', false], ['i2', 'RESPUESTA: ```json\n{"nombre":"Ana","edad":30}\n```', true],
  ['i3', 'RESPUESTA:\n1. Pera\n2. Uva\n3. Kiwi\n4. Fresa\n5. Piña', true], ['i3', 'RESPUESTA:\n1. Pera\n2. Mango\n3. Kiwi\n4. Fresa\n5. Piña', false], ['i3', 'RESPUESTA:\n1. Pera\n2. Uva', false],
  ['i4', 'RESPUESTA: Hoy comí con mis amigos y quiero decirles muchas gracias.', true], ['i4', 'RESPUESTA: Terminamos el trabajo juntos y por eso les decimos muchas gracias.', false], ['i4', 'RESPUESTA: Con mucho cariño y alegría hoy queremos decirles a todos gracias.', false], ['i4', 'RESPUESTA: Gracias por todo lo que hicieron por nosotros durante este año.', false],
  ['i5', 'RESPUESTA: LISTO', true], ['i5', 'RESPUESTA: listo', false], ['i6', 'RESPUESTA: buenos días', true], ['i6', 'RESPUESTA: Buenos días.', true], ['i6', 'RESPUESTA: buenas tardes', false],
  ['e1', 'RESPUESTA: Santo Domingo', true], ['e1', 'RESPUESTA: Santiago', false], ['e2', 'RESPUESTA: lápices', true], ['e2', 'RESPUESTA: lápiz', false], ['e5', 'RESPUESTA: MCMXCIV', true], ['e5', 'RESPUESTA: MCMXCIX', false],
  ['e6', 'RESPUESTA: Gabriel García Márquez', true], ['d6', 'RESPUESTA: -4 2 2 4 -3', true], ['d6', 'RESPUESTA: 4 2 2 4 3', false], ['d4', 'RESPUESTA: 1 5 3 4 2', true], ['d4', 'RESPUESTA: 1 5 2 3 4', false], ['d14', 'RESPUESTA:\nEl gato duerme muy tranquilo hoy\nMi hermana prepara una torta deliciosa aquí\nLos niños juegan felices en el parque grande cerca', false], ['d14', 'RESPUESTA:\nHoy llueve mucho aquí\nLa abuela cocina arroz con habichuelas\nLos vecinos celebran la fiesta del barrio con música', false], ['d14', 'RESPUESTA:\nHoy llueve mucho en casa\nLa abuela cocina arroz con habichuelas hoy\nLos vecinos celebran la fiesta del barrio con música', true], ['d15', 'RESPUESTA: j-i-h-g-f-e-d-c-b-a', true], ['d15', 'RESPUESTA: a-b-c-d-e-f-g-h-i-j', false], ['e4', 'RESPUESTA: 1492', true], ['e4', 'RESPUESTA: 1942', false], ['c1', 'RESPUESTA: 7.378', true], ['c1', 'RESPUESTA: 7378 pesos', true],
];
for (const [id, resp, ok] of casos) { const t = EXAMEN.find(x => x.id === id), r = calificar(t, resp); if (r.ok !== ok) mal(id, JSON.stringify(resp), 'dio', r.ok, 'y debía dar', ok); }
if (extraer('<pensamiento>x</pensamiento>pienso...\nRESPUESTA: 42\n') !== '42') mal('extraer 1');
if (extraer('RESPUESTA: a\nmás\nRESPUESTA: b') !== 'b') mal('extraer 2'); if (extraer('hola\nadiós') !== 'adiós') mal('extraer 3');
for (const [a, b] of [['1.234,5', 1234.5], ['1,234.5', 1234.5], ['14880', 14880], ['0,05', 0.05], ['7.378', 7378], ['3,5', 3.5], ['$1,10', 1.1]]) if (numero(a) !== b) mal('numero', a, numero(a), b);
/* 4) tamaños y rutas */
const corto = conjunto('corto'), cats = {}; corto.forEach(t => cats[t.c] = (cats[t.c] || 0) + 1); console.log('corto:', corto.length, JSON.stringify(cats), '· completo:', EXAMEN.length);
const base = { codigo: ['groq', 'cerebras', 'gemini'], general: ['groq', 'cerebras', 'gemini'] };
const R = (ok, de) => ({ ok, de });
const por = { groq: { resumen: { codigo: R(4, 5), logica: R(2, 3), instrucciones: R(3, 3), espanol: R(3, 3), calculo: R(2, 3) }, ms: 900 }, cerebras: { resumen: { codigo: R(5, 5), logica: R(3, 3), instrucciones: R(2, 3), espanol: R(3, 3), calculo: R(3, 3) }, ms: 400 }, gemini: { resumen: { codigo: R(5, 5), logica: R(3, 3), instrucciones: R(3, 3), espanol: R(3, 3), calculo: R(3, 3) }, ms: 3000 }, zai: { resumen: { codigo: R(1, 5), logica: R(1, 3), instrucciones: R(1, 3), espanol: R(2, 3), calculo: R(1, 3) }, ms: 2000 } };
const rt = rutasMedidas(por, base); console.log('rutas:', JSON.stringify(rt));
if (!rt || rt.codigo[0] !== 'cerebras' || rt.codigo.at(-1) !== 'zai' || rt.codigo[1] !== 'gemini') mal('rutas código', rt && rt.codigo);
const por2 = JSON.parse(JSON.stringify(por)); por2.cerebras.errores = 9; por2.cerebras.intentos = 17; const rt2 = rutasMedidas(por2, base);
if (rt2.codigo[0] === 'cerebras') mal('una mente que falla a menudo no debe ir primera', rt2.codigo);
if (rutasMedidas({ groq: por.groq, zai: por.zai }, base) !== null) mal('con menos de 3 mentes no debe cambiar nada');
console.log(fallos ? '\n' + fallos + ' FALLO(S)' : '\nTodo bien: ' + EXAMEN.length + ' tareas verificadas'); process.exit(fallos ? 1 : 0);
