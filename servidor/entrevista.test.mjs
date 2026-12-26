/* Pruebas de la entrevista y la autorrevisión del taller: nada inventado llega a la página.  Uso: node entrevista.test.mjs */
import assert from 'node:assert'; import { limpiarFicha, preguntaDe, faltantes, quiereYa, cancela, revisarSitio, fallosDeContenido, pendientes, numeros, conApoyo, fichaEnTexto } from './sitio/entrevista.js'; import { normalizarSitio, renderHtml } from './sitio/render.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const igual = (a, b, m) => { assert.deepStrictEqual(a, b, m); n++; };
igual([...numeros('RD$1,500, 1.200 y 2 mil o 3k')], [1500, 1200, 2000, 3000], 'entiende cómo se escriben los precios aquí');
ok(conApoyo('RD$500', 'el corte a 500 pesos') && !conApoyo('RD$550', 'el corte a 500 pesos'), 'compara números enteros');

/* Ficha: solo lo que la persona dijo */
const dicho = 'Quiero una página para Barbería El Fígaro en Santiago. Corte a RD$500 y barba a 300 pesos. Mi WhatsApp es 809-555-1234';
const f = limpiarFicha({ negocio: 'Barbería El Fígaro', tipo: 'barbería', ofrece: [{ nombre: 'Corte', precio: 'RD$500' }, { nombre: 'Barba', precio: '300 pesos' }, { nombre: 'Masaje facial', precio: 'RD$900' }], ciudad: 'Santiago', direccion: 'Calle del Sol 45', whatsapp: '(809) 555-1234', redes: ['@elfigaro'], horario: 'Lunes a sábado 9 a 7', colores: 'negro y dorado', objetivo: '' }, dicho);
igual([f.negocio, f.ciudad, f.whatsapp, f.ofrece.length], ['Barbería El Fígaro', 'Santiago', '(809) 555-1234', 2], 'guarda lo que dijo');
igual([f.direccion, f.redes, f.horario, f.colores], ['', [], '', ''], 'borra lo que la IA se inventó');
const p = preguntaDe(f); ok(/horas abres/.test(p) && !/WhatsApp\?|se llama|cuesta|ciudad/.test(p), 'pregunta solo lo que falta'); ok(/no lo inventes\): horario/.test(fichaEnTexto(f)), 'y le dice a la IA qué no inventar');
ok(preguntaDe({ ...f, horario: 'Lunes a sábado 9 a 7' }) === '', 'con lo importante no pregunta más'); ok(faltantes(limpiarFicha({}, '')).length >= 8, 'sin datos, pregunta todo');
for (const x of ['hazla así', 'dale', 'Sí.', 'no tengo más']) ok(quiereYa(x), 'empieza con «' + x + '»'); ok(!quiereYa('el horario es de 9 a 7') && cancela('olvídalo') && !cancela('no tengo horario fijo'), 'distingue contestar de cancelar');

/* Revisión */
const plan = { negocio: 'Barbería El Fígaro', whatsapp: '+56 2 2345 6789', direccion: 'Av. 27 de Febrero 120', horarios: [{ dias: 'Lunes a viernes', horas: '8:00 a. m. – 9:00 p. m.' }], lema: 'Más de 20 años cortando en Santiago', descripcion: 'Cortes y barba en Santiago.', secciones: [
  { tipo: 'portada', titulo: 'Tu corte, bien hecho', texto: 'Cortes y barba en Santiago. Somos líderes con 5000 clientes.', datos: ['Corte RD$500', '15 años de experiencia'] },
  { tipo: 'catalogo', id: 'servicios', items: [{ nombre: 'Corte', precio: 'RD$500' }, { nombre: 'Corte de niño', precio: 'RD$350', texto: 'Con paciencia. Incluye envío gratis.' }] },
  { tipo: 'nosotros', titulo: 'La casa', parrafos: ['Trabajamos en Santiago. Desde 1998 ganamos premios.'], cifras: [{ numero: '5000+', texto: 'clientes' }] },
  { tipo: 'testimonios', titulo: 'Opiniones', items: [{ texto: 'El mejor corte de mi vida, volveré siempre.', nombre: 'Juan Pérez' }] }, { tipo: 'contacto' }] };
const { sitio: s, hechos } = revisarSitio(normalizarSitio(plan, { pedido: '' }), { dicho: 'Barbería El Fígaro en Santiago. Corte RD$500 y barba a 300 pesos', ficha: { ...f, whatsapp: '' } }), html = renderHtml(s);
for (const x of ['56223456789', '27 de Febrero', '9:00 p. m.', '20 años', '5000', '15 años', 'RD$350', '1998', 'premios', 'Juan Pérez', 'envío gratis', '809-555-0100', '18095550100']) ok(!html.includes(x), 'no sale en la página: ' + x);
ok(html.includes('RD$500') && html.includes('Precio pendiente') && html.includes('WhatsApp: pendiente'), 'lo real se queda y lo que falta dice «pendiente»');
ok(/<h3>Barba<\/h3>|<h4>Barba<\/h4>/.test(html) && html.includes('RD$300'), 'agrega el servicio que la IA olvidó, con su precio'); ok(hechos.length >= 5, 'cuenta lo que corrigió: ' + hechos.length);
const q = pendientes(s, f).join(); ok(/WhatsApp/.test(q) && /precios/.test(q) && /horario/.test(q), 'lista lo pendiente');
const anclas = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]); ok(anclas.length && anclas.every(a => html.includes('id="' + a + '"')), 'ningún enlace apunta a la nada');

/* Con número real: el botón lleva el mensaje escrito, y las redes salen */
const real = normalizarSitio(plan, { pedido: 'mi whatsapp 809-555-1234' }); real.redes = ['@elfigaro', 'facebook.com/elfigaro', 'javascript:alert(1)']; const h2 = renderHtml(real);
ok(h2.includes('https://wa.me/18095551234?text=Hola') && !/wa\.me\/18095551234"/.test(h2), 'WhatsApp abre con el mensaje escrito'); ok(h2.includes('https://www.instagram.com/elfigaro') && h2.includes('https://facebook.com/elfigaro') && !h2.includes('javascript:'), 'redes con enlace bueno, sin enlaces raros');
ok(fallosDeContenido({ secciones: [{ tipo: 'portada', titulo: 'Bienvenidos a la barbería', texto: '' }] }).length === 3, 'detecta página corta, frase gastada y portada sin texto');
console.log('Todo bien: ' + n + ' comprobaciones');
