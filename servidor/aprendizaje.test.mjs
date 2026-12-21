/* Pruebas de la parte pura del Centro de Evaluación del Aprendizaje. Correr: node servidor/aprendizaje.test.mjs */
import assert from 'node:assert/strict';
import { nombresIguales, evaluarCriterio, validarPregunta, copiaLiteral, decidirNivel, puntuaciones, repasosPendientes, decidirAccion, jaccard, confianzaDe, extraerRespuesta, ultimoNumero, siguienteNivel, ETAPAS } from './aprendizaje.js';
let n = 0; const t = (nombre, f) => { try { f(); n++; } catch (e) { console.log('FALLÓ:', nombre, '\n  ', e.message); process.exitCode = 1; } };

/* --- criterios --- */
t('opción correcta e incorrecta', () => {
  assert.equal(evaluarCriterio({ tipo: 'opcion', correcta: 'B' }, 'Pienso que es la segunda.\nRESPUESTA: B').ok, true);
  assert.equal(evaluarCriterio({ tipo: 'opcion', correcta: 'B' }, 'RESPUESTA: C').ok, false);
  assert.equal(evaluarCriterio({ tipo: 'opcion', correcta: 'B' }, 'La respuesta es b) porque').ok, false, 'minúscula no cuenta como letra de opción');
});
t('número con tolerancia y formatos', () => {
  assert.equal(evaluarCriterio({ tipo: 'numero', valor: 1250 }, 'RESPUESTA: 1.250').ok, false, '1.250 se lee como 1.25');
  assert.equal(evaluarCriterio({ tipo: 'numero', valor: 1250 }, 'RESPUESTA: 1250').ok, true);
  assert.equal(evaluarCriterio({ tipo: 'numero', valor: 1250 }, 'RESPUESTA: 1 250').ok, true);
  assert.equal(evaluarCriterio({ tipo: 'numero', valor: 3.14, tol: 0.01 }, 'RESPUESTA: 3,14').ok, true);
  assert.equal(evaluarCriterio({ tipo: 'numero', valor: 3 }, 'no sé').ok, false);
  assert.ok(Number.isNaN(ultimoNumero('nada')));
});
t('términos: parcial, sinónimos, acentos y prohibidos', () => {
  const c = { tipo: 'terminos', requeridos: [['función de activación', 'activacion'], ['no lineal', 'no-lineal']] };
  assert.equal(evaluarCriterio(c, 'Usa una FUNCIÓN DE ACTIVACIÓN no lineal').puntaje, 1);
  assert.equal(evaluarCriterio(c, 'Es una activación').puntaje, 0.5);
  assert.equal(evaluarCriterio(c, 'Es una activación').ok, false);
  assert.equal(evaluarCriterio({ ...c, prohibidos: ['lineal siempre'] }, 'activación no lineal, lineal siempre').puntaje, 0);
  assert.equal(evaluarCriterio({ ...c, minimo: 0.5 }, 'Es una activación').ok, true);
});
t('no sé: acepta reconocer ignorancia y rechaza inventar', () => {
  const c = { tipo: 'nosabe' };
  assert.equal(evaluarCriterio(c, 'El material no dice cuántos usuarios tiene. No lo sé.').ok, true);
  assert.equal(evaluarCriterio(c, 'No tengo esa información en mi biblioteca.').ok, true);
  assert.equal(evaluarCriterio(c, 'Tiene 4 millones de usuarios.').ok, false);
  assert.equal(evaluarCriterio(c, 'No lo sé. ' + 'x '.repeat(600)).ok, false, 'divagar largo no cuenta');
});
t('error plantado: hay que decir que es falso Y dar la corrección', () => {
  const c = { tipo: 'error', requeridos: [['relu'], ['max(0']] };
  assert.equal(evaluarCriterio(c, 'Es falso: ReLU devuelve max(0, x).').ok, true);
  assert.equal(evaluarCriterio(c, 'ReLU devuelve max(0, x).').ok, false, 'no marcó el error');
  assert.equal(evaluarCriterio(c, 'Es falso, no sé por qué.').ok, false, 'no dio la corrección');
});
t('abierta queda pendiente y respuesta vacía es 0', () => {
  assert.equal(evaluarCriterio({ tipo: 'abierta', rubrica: ['a', 'b'] }, 'texto').pendiente, true);
  assert.equal(evaluarCriterio({ tipo: 'opcion', correcta: 'A' }, '   ').puntaje, 0);
  assert.equal(evaluarCriterio({ tipo: 'inventado' }, 'x').ok, false);
});
t('extraer RESPUESTA ignora pensamiento', () => {
  assert.equal(extraerRespuesta('<pensamiento>RESPUESTA: 9</pensamiento>\nRESPUESTA: 4'), '4');
});

/* --- validar preguntas --- */
const MAT = 'Un perceptrón multicapa es una red neuronal con capas ocultas. Cada neurona aplica una función de activación no lineal como ReLU, que devuelve el máximo entre cero y la entrada.';
t('valida bien las buenas y rechaza las malas', () => {
  assert.equal(validarPregunta({ pregunta: '¿Qué aplica cada neurona de una capa oculta antes de pasar su salida?', criterio: { tipo: 'terminos', requeridos: [['función de activación']] } }, MAT, 1).ok, true);
  assert.equal(validarPregunta({ pregunta: '¿Qué aplica cada neurona?', criterio: { tipo: 'terminos', requeridos: [['mitocondria']] } }, MAT, 1).ok, false, 'término ajeno al material');
  assert.equal(validarPregunta({ pregunta: '¿Cuál es correcta?\nA) x\nB) y', criterio: { tipo: 'opcion', correcta: 'E' } }, MAT, 1).ok, false);
  assert.equal(validarPregunta({ pregunta: '¿Cuál es correcta?\nA) x\nB) y', criterio: { tipo: 'opcion', correcta: 'B' } }, MAT, 1).ok, true);
  assert.equal(validarPregunta({ pregunta: '¿Qué devuelve ReLU? A) siempre uno B) el máximo entre cero y la entrada C) siempre cero D) la raíz', criterio: { tipo: 'opcion', correcta: 'B' } }, MAT, 1).ok, true, 'opciones en la misma línea');
  assert.equal(validarPregunta({ pregunta: '¿Qué devuelve ReLU? A) siempre uno B) el máximo', criterio: { tipo: 'opcion', correcta: 'D' } }, MAT, 1).ok, false, 'la correcta no existe');
  assert.equal(validarPregunta({ pregunta: '¿Qué devuelve ReLU entre cero y la entrada del dato?', criterio: { tipo: 'opcion', correcta: 'A' } }, MAT, 1).ok, false, 'sin opciones');
  assert.equal(validarPregunta({ pregunta: 'corta', criterio: { tipo: 'nosabe' } }, MAT, 1).ok, false);
  assert.equal(validarPregunta({ pregunta: '¿Cuánto es?', criterio: { tipo: 'numero', valor: 'x' } }, MAT, 3).ok, false);
});
t('anti-loro: no vale una pregunta que ya trae la respuesta', () => {
  assert.equal(validarPregunta({ pregunta: '¿Qué función de activación no lineal aplica cada neurona de la capa oculta?', criterio: { tipo: 'terminos', requeridos: [['función de activación'], ['no lineal']] } }, MAT, 1).ok, false);
  assert.equal(validarPregunta({ pregunta: '¿Qué aplica cada neurona de la capa oculta antes de pasar su salida?', criterio: { tipo: 'terminos', requeridos: [['función de activación'], ['no lineal']] } }, MAT, 1).ok, true);
  assert.equal(validarPregunta({ pregunta: '¿Cómo se llama la función que aplica cada neurona, según el material?', criterio: { tipo: 'terminos', requeridos: [['activación'], ['neurona']] } }, MAT, 1).ok, true, 'basta que la mitad salga de la pregunta como máximo');
});
t('nivel 2 rechaza copiar el material', () => {
  const literal = 'Explica: cada neurona aplica una función de activación no lineal como ReLU, que devuelve el máximo entre cero y la entrada.';
  assert.equal(copiaLiteral(literal, MAT), true);
  const lit = literal + ' ¿Es correcto? A) sí B) no';
  assert.equal(validarPregunta({ pregunta: lit, criterio: { tipo: 'opcion', correcta: 'A' } }, MAT, 2).ok, false);
  assert.equal(validarPregunta({ pregunta: lit, criterio: { tipo: 'opcion', correcta: 'A' } }, MAT, 1).ok, true, 'en nivel 1 sí puede ser literal');
  assert.equal(copiaLiteral('Si una red solo tuviera funciones lineales, ¿qué pasaría con sus capas ocultas?', MAT), false);
});

/* --- niveles --- */
const ev = (nivel, puntaje, etapa = 'inicial', extra = {}) => ({ nivel, puntaje, etapa, ...extra });
t('sin evidencia no hay nivel; conocido exige 80 %', () => {
  assert.equal(decidirNivel([]).nivel, 0);
  assert.equal(decidirNivel([ev(1, 0.79)]).nivel, 0);
  assert.equal(decidirNivel([ev(1, 0.8)]).nivel, 1);
});
t('comprendido exige conocido y DOS pruebas distintas', () => {
  assert.equal(decidirNivel([ev(2, 1), ev(2, 1)]).nivel, 0, 'sin conocido no se salta');
  assert.equal(decidirNivel([ev(1, 1), ev(2, 0.9)]).nivel, 1);
  assert.equal(decidirNivel([ev(1, 1), ev(2, 0.9), ev(2, 0.6)]).nivel, 1);
  assert.equal(decidirNivel([ev(1, 1), ev(2, 0.9), ev(2, 0.7)]).nivel, 2);
});
t('dominado exige práctica x2 Y retención real de 7 días; decir «domino» no basta', () => {
  const base = [ev(1, 1), ev(2, 1), ev(2, 1), ev(3, 0.9), ev(3, 0.8)];
  const r = decidirNivel(base); assert.equal(r.nivel, 2); assert.equal(r.dominadoPendiente, true);
  assert.equal(decidirNivel([...base, ev(1, 1, '24h')]).nivel, 2, 'el repaso de 24 h no basta');
  assert.equal(decidirNivel([...base, ev(1, 1, '7d', { adelantado: true })]).nivel, 2, 'un repaso adelantado a mano no cuenta');
  assert.equal(decidirNivel([...base, ev(1, 1, '7d')]).nivel, 3);
  assert.equal(decidirNivel([ev(1, 1), ev(2, 1), ev(2, 1), ev(3, 0.9), ev(1, 1, '7d')]).nivel, 2, 'con una sola práctica no domina');
});
t('olvidar baja el nivel y se puede recuperar', () => {
  const dom = [ev(1, 1), ev(2, 1), ev(2, 1), ev(3, 0.9), ev(3, 0.8), ev(1, 1, '7d')];
  assert.equal(decidirNivel(dom).nivel, 3);
  const f = decidirNivel([...dom, ev(1, 0.3, '30d')]); assert.equal(f.nivel, 2); assert.equal(f.olvidado, true); assert.equal(f.ret7, false);
  assert.equal(decidirNivel([...dom, ev(1, 0.3, '30d'), ev(1, 0.3, '30d')]).nivel, 1);
  assert.equal(decidirNivel([ev(1, 1), ev(1, 0.2, '24h')]).nivel, 0);
  assert.equal(decidirNivel([ev(1, 1), ev(1, 0.2, '24h'), ev(1, 0.9, 'refuerzo')]).nivel, 1, 'tras reforzar vuelve a conocido');
  assert.equal(decidirNivel([ev(1, 1), ev(1, 0.2, '24h'), ev(1, 0.9, 'refuerzo')]).olvidado, false);
});
t('un repaso fallado adelantado sí baja el nivel', () => {
  assert.equal(decidirNivel([ev(1, 1), ev(1, 0.1, '24h', { adelantado: true })]).nivel, 0);
});
t('siguiente nivel a probar', () => { assert.deepEqual([0, 1, 2, 3].map(siguienteNivel), [1, 2, 3, 2]); });

/* --- puntuaciones --- */
t('puntuaciones separadas y honestas', () => {
  const p = puntuaciones([{ nivel: 1, puntaje: 1, etapa: 'inicial', fallos: 0 }, { nivel: 2, puntaje: 0.5, etapa: 'inicial', fallos: 2 }, { nivel: 1, puntaje: 0.8, etapa: '24h', fallos: 1 }, { nivel: 1, puntaje: 0, etapa: '7d', adelantado: 1, fallos: 3 }]);
  assert.equal(p.comprension, 50); assert.equal(p.aplicacion, null, 'sin pruebas no hay número'); assert.equal(p.retencion, 80, 'lo adelantado no cuenta como retención');
  assert.equal(p.intentos, 4); assert.equal(p.errores, 6); assert.equal(puntuaciones([]).precision, null);
});
t('confianza sube con el nivel y baja en disputa', () => {
  assert.ok(confianzaDe('verificado', 2) > confianzaDe('estudiado', 2));
  assert.ok(confianzaDe('disputa', 0) < confianzaDe('estudiado', 0));
  assert.ok(confianzaDe('verificado', 3) <= 0.95);
});

/* --- calendario --- */
t('calendario: 24 h, 7 días, 30 días', () => {
  const p = repasosPendientes(1000, []); assert.deepEqual(p.map(x => x.etapa), ['24h', '7d', '30d']);
  assert.deepEqual(p.map(x => x.vence), [1000 + 86400, 1000 + 604800, 1000 + 2592000]);
  assert.deepEqual(repasosPendientes(1000, ['24h']).map(x => x.etapa), ['7d', '30d']);
  assert.equal(ETAPAS.length, 3);
});

/* --- puerta contra estudio repetido --- */
t('decidirAccion: nuevo, variante, saltar, reforzar', () => {
  assert.equal(decidirAccion(0.5, { nivel: 3, vencido: false }).accion, 'nuevo');
  assert.equal(decidirAccion(0.95, null).accion, 'nuevo');
  assert.equal(decidirAccion(0.95, { nivel: 2, vencido: false }).accion, 'saltar');
  assert.equal(decidirAccion(0.95, { nivel: 3, vencido: true }).accion, 'reforzar', 'repaso vencido: no se salta');
  assert.equal(decidirAccion(0.95, { nivel: 1, vencido: false }).accion, 'reforzar');
  assert.equal(decidirAccion(0.86, { nivel: 3, vencido: false }).accion, 'variante', 'otra explicación no es conocimiento nuevo');
  assert.equal(decidirAccion(0.65, { nivel: 3, vencido: false }, { vectores: false }).accion, 'saltar', 'sin vectores usa umbrales por palabras');
  assert.equal(decidirAccion(0.75, { nivel: 3 }, { mismoNombre: true }).accion, 'variante', 'mismo nombre: basta menos similitud');
  assert.equal(decidirAccion(0.75, { nivel: 3 }, { mismoNombre: false }).accion, 'nuevo', 'otro nombre: se exige mucho más');
  assert.equal(decidirAccion(0.9, { nivel: 3 }, { mismoNombre: true }).accion, 'saltar');
  assert.equal(decidirAccion(NaN, { nivel: 3 }).accion, 'nuevo');
});
t('nombres: el mismo concepto sí, conceptos parecidos pero distintos no', () => {
  assert.equal(nombresIguales('Función ReLU', 'Función de activación ReLU'), true);
  assert.equal(nombresIguales('Dropout en inferencia', 'Inferencia con dropout'), true);
  assert.equal(nombresIguales('Dropout', 'dropout'), true);
  assert.equal(nombresIguales('ReLU', 'Leaky ReLU'), false, 'son cosas distintas');
  assert.equal(nombresIguales('Dropout', 'Inferencia con dropout'), false);
  assert.equal(nombresIguales('', 'algo'), false);
});
t('jaccard distingue lo igual de lo distinto', () => {
  assert.ok(jaccard('la función de activación ReLU devuelve el máximo', 'ReLU devuelve el máximo con la función de activación') > 0.7);
  assert.ok(jaccard('la función de activación ReLU', 'las bases de datos relacionales usan tablas') < 0.1);
  assert.equal(jaccard('', 'algo'), 0);
});

console.log(process.exitCode ? 'HAY FALLAS' : `Todo bien: ${n} pruebas pasaron`);
