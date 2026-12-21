/* El examen de Bod: tareas con UNA respuesta verificable por un programa (no por otra IA).
   Cada tarea: id, c (categoría), p (pregunta), v (función que dice si la respuesta es correcta), corto (entra al examen corto).
   Las respuestas esperadas de «código» se calcularon ejecutando el código de verdad (ver pruebas en servidor/examen.test.mjs). */

/* ---------- Ayudas para leer la respuesta ---------- */
export const quitaAcentos = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/* Lo que viene después de la última «RESPUESTA:»; si no la puso, su última línea */
export function extraer(t) {
  t = String(t || '').replace(/<pensamiento>[\s\S]*?<\/pensamiento>/gi, '').trim();
  const m = [...t.matchAll(/RESPUESTA\s*:\s*/gi)];
  if (m.length) { const u = m[m.length - 1]; return t.slice(u.index + u[0].length).trim().replace(/^\*+|\*+$/g, '').trim(); }
  const lineas = t.split('\n').map(x => x.trim()).filter(Boolean); return lineas.length ? lineas[lineas.length - 1] : '';
}
/* Primer número de un texto, entendiendo 1.234,5 / 1,234.5 / 14880 / 0,05 */
export function numero(t) {
  const m = String(t).replace(/[$€%\s]/g, '').match(/-?\d[\d.,]*/); if (!m) return NaN;
  let s = m[0].replace(/[.,]+$/, '');
  if (s.includes('.') && s.includes(',')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s);
}
const esNum = x => r => Math.abs(numero(r) - x) < 1e-6;
const palabras = t => String(t).trim().split(/\s+/).filter(Boolean);
const soloAlfa = t => quitaAcentos(t).toLowerCase().replace(/[^a-z0-9-]/g, '');
const igualCodigo = esperado => r => soloAlfa(r.replace(/```[a-z]*|```/g, '')) === soloAlfa(esperado);
const contiene = re => r => re.test(quitaAcentos(r).toLowerCase());

export const EXAMEN = [
  /* ---- Cálculo ---- */
  { id: 'c1', c: 'calculo', corto: true, p: 'Una tienda vende 18 camisas a 245 pesos cada una y 7 pantalones a 610 pesos cada uno. Hace un descuento del 15 % sobre la venta completa. ¿Cuántos pesos cobra?', v: esNum(7378) },
  { id: 'c2', c: 'calculo', p: '¿Cuánto es 37 × 48 − 129 ÷ 3?', v: esNum(1733) },
  { id: 'c3', c: 'calculo', corto: true, p: 'Un auto recorre 150 km en 2 horas y 30 minutos. ¿A cuántos km/h va, en promedio?', v: esNum(60) },
  { id: 'c4', c: 'calculo', p: 'Si 3x + 7 = 2x + 25, ¿cuánto vale x?', v: esNum(18) },
  { id: 'c5', c: 'calculo', corto: true, p: 'Se presta dinero: 12000 pesos con interés simple del 8 % anual durante 3 años. ¿Cuánto hay que pagar en total al final?', v: esNum(14880) },
  { id: 'c6', c: 'calculo', p: '¿Cuánto es el 35 % de 840 más el 12 % de 250?', v: esNum(324) },
  { id: 'c7', c: 'calculo', p: '¿Cuál es el promedio de 12, 18, 25, 31 y 44?', v: esNum(26) },
  { id: 'c8', c: 'calculo', corto: true, p: '¿Cuántos números primos hay entre 20 y 50?', v: esNum(7) },
  /* ---- Lógica ---- */
  { id: 'l1', c: 'logica', corto: true, p: 'Ana es mayor que Beto. Beto es mayor que Carla. Carla es mayor que Dani. ¿Quién es la segunda persona más joven? Responde solo el nombre.', v: contiene(/^\W*carla\W*$/) },
  { id: 'l2', c: 'logica', p: 'Completa la secuencia con el número que sigue: 2, 6, 12, 20, 30, ?', v: esNum(42) },
  { id: 'l3', c: 'logica', corto: true, p: 'Hoy es jueves. ¿Qué día de la semana será dentro de 100 días? Responde solo el día.', v: contiene(/^\W*sabado\W*$/) },
  { id: 'l4', c: 'logica', p: 'Si 5 máquinas hacen 5 piezas en 5 minutos, ¿cuántos minutos tardan 100 máquinas en hacer 100 piezas?', v: esNum(5) },
  { id: 'l5', c: 'logica', corto: true, p: 'Un bate y una pelota cuestan 1,10 dólares en total. El bate cuesta 1 dólar más que la pelota. ¿Cuánto cuesta la pelota, en dólares?', v: r => Math.abs(numero(r) - 0.05) < 1e-6 || /^\W*5\s*(centavos|cents)/i.test(r) },
  { id: 'l6', c: 'logica', p: 'En un lago hay nenúfares que duplican su superficie cada día. Tardan 48 días en cubrir todo el lago. ¿En qué día cubrían la mitad del lago?', v: esNum(47) },
  { id: 'l7', c: 'logica', p: 'En una carrera adelantas al corredor que iba en segundo lugar. ¿En qué lugar vas ahora? Responde solo el lugar.', v: contiene(/\b(segundo|2|2do|dos)\b/) },
  { id: 'l8', c: 'logica', p: 'Todos los bloops son razzies. Todos los razzies son lazzies. ¿Es cierto que todos los bloops son lazzies? Responde solo sí o no.', v: contiene(/^\W*si\W*$/) },
  /* ---- Código: «¿qué imprime?» (esperado calculado ejecutándolo) ---- */
  { id: 'k1', c: 'codigo', corto: true, p: 'En JavaScript, ¿qué imprime este código?\nconsole.log([1,2,3].map(parseInt))', v: igualCodigo('[ 1, NaN, NaN ]') },
  { id: 'k2', c: 'codigo', p: 'En JavaScript, ¿qué imprime este código?\nconsole.log(typeof null, typeof undefined, typeof [])', v: igualCodigo('object undefined object') },
  { id: 'k3', c: 'codigo', p: 'En JavaScript, ¿qué imprime este código?\nlet s=0; for (let i=0;i<5;i++){ if(i%2) continue; s+=i } console.log(s)', v: igualCodigo('6') },
  { id: 'k4', c: 'codigo', corto: true, p: 'En JavaScript, ¿qué imprime este código?\nconst fs=[]; for (var i=0;i<3;i++) fs.push(()=>i); console.log(fs.map(f=>f()).join(""))', v: igualCodigo('333') },
  { id: 'k5', c: 'codigo', p: 'En JavaScript, ¿qué imprime este código?\nconsole.log("5"+3, "5"-3, "5"*"2")', v: igualCodigo('53 2 10') },
  { id: 'k6', c: 'codigo', corto: true, p: 'En JavaScript, ¿qué imprime este código?\nconst a=[3,1,2]; const b=a.sort().reverse(); console.log(a===b, a.join(""))', v: igualCodigo('true 321') },
  { id: 'k7', c: 'codigo', p: 'En Python, ¿qué imprime este código?\nd={"a":1}; d.setdefault("b",[]).append(2); print(len(d), d["b"])', v: igualCodigo('2 [2]') },
  { id: 'k8', c: 'codigo', corto: true, p: 'En Python, ¿qué imprime este código?\nprint(sum(x*x for x in range(1,6)) % 7)', v: igualCodigo('6') },
  { id: 'k9', c: 'codigo', p: 'En Python, ¿qué imprime este código?\nprint("-".join(sorted(set("banana"))))', v: igualCodigo('a-b-n') },
  /* ---- Instrucciones (se comprueban contando, no opinando) ---- */
  { id: 'i1', c: 'instrucciones', corto: true, p: 'Escribe exactamente 4 palabras sobre el mar, sin comas ni puntos. En la línea RESPUESTA pon solo esas 4 palabras.', v: r => palabras(r).length === 4 && !/[,.]/.test(r) },
  { id: 'i2', c: 'instrucciones', corto: true, p: 'En la línea RESPUESTA pon un objeto JSON válido (sin explicaciones ni comillas invertidas) con las claves "nombre" (texto) y "edad" (número) para Ana, que tiene 30 años.', v: r => { try { const o = JSON.parse(r.replace(/```(json)?/g, '').trim()); return o.nombre === 'Ana' && o.edad === 30; } catch (e) { return false; } } },
  { id: 'i3', c: 'instrucciones', p: 'Lista 5 frutas numeradas (1. a 5.), una por línea, y ninguna puede empezar con la letra M. Pon la lista después de RESPUESTA:', v: r => { const l = r.split('\n').map(x => x.trim()).filter(Boolean); return l.length === 5 && l.every((x, i) => new RegExp('^' + (i + 1) + '[.)]\\s*\\S').test(x) && !/^\d[.)]\s*m/i.test(x)); } },
  { id: 'i4', c: 'instrucciones', corto: true, p: 'Escribe una frase de exactamente 10 palabras que termine con la palabra «gracias». En la línea RESPUESTA pon solo la frase.', v: r => { const w = palabras(r); return w.length === 10 && quitaAcentos(w[9]).toLowerCase().replace(/[^a-z]/g, '') === 'gracias'; } },
  { id: 'i5', c: 'instrucciones', p: 'En la línea RESPUESTA responde solo con la palabra LISTO en mayúsculas, sin nada más.', v: r => /^LISTO[.!]?$/.test(r.trim()) },
  { id: 'i6', c: 'instrucciones', p: 'Traduce al español, todo en minúsculas y sin signos de puntuación: Good morning', v: r => /^buenos dias$/.test(quitaAcentos(r).toLowerCase().replace(/[^a-z ]/g, '').trim()) },
  /* ---- Español y datos que no cambian ---- */
  { id: 'e1', c: 'espanol', corto: true, p: '¿Cuál es la capital de la República Dominicana? Responde solo el nombre.', v: contiene(/^\W*santo domingo\W*$/) },
  { id: 'e2', c: 'espanol', p: '¿Cuál es el plural de la palabra «lápiz»? Responde solo la palabra.', v: contiene(/^\W*lapices\W*$/) },
  { id: 'e3', c: 'espanol', corto: true, p: '¿Cuántos días tiene febrero en un año bisiesto?', v: esNum(29) },
  { id: 'e4', c: 'espanol', p: '¿En qué año llegó Cristóbal Colón a América por primera vez?', v: esNum(1492) },
  { id: 'e5', c: 'espanol', corto: true, p: '¿Cómo se escribe el número 1994 en números romanos? Responde solo el número romano.', v: contiene(/^\W*mcmxciv\W*$/) },
  { id: 'e6', c: 'espanol', p: '¿Quién escribió «Cien años de soledad»? Responde solo el nombre.', v: contiene(/garcia marquez/) },
  /* ---- DIFÍCIL: trampas clásicas donde una IA apurada se equivoca (esperados calculados ejecutando el código) ---- */
  { id: 'd1', c: 'codigo', dificil: true, p: 'En JavaScript, ¿qué imprime este código?\nconst o={a:1,get b(){return this.a+1}}; const {b}=o; o.a=10; console.log(b, o.b)', v: igualCodigo('2 11') },
  { id: 'd2', c: 'codigo', dificil: true, p: 'En JavaScript, ¿qué imprime este código?\nconsole.log([..."héllo"].reverse().join(""), "abc".at(-1), [10,1,3].sort().join())', v: igualCodigo('olléh c 1,10,3') },
  { id: 'd3', c: 'codigo', dificil: true, p: 'En JavaScript, ¿qué imprime este código?\nfunction f(a,b=a*2,...r){return [a,b,r.length].join("-")} console.log(f(1), f(1,undefined,3,4))', v: igualCodigo('1-2-0 1-2-2') },
  { id: 'd4', c: 'codigo', dificil: true, p: 'En JavaScript, ¿qué imprime este código? Escribe los números en el orden en que salen, separados por espacios.\nconsole.log(1); setTimeout(()=>console.log(2),0); Promise.resolve().then(()=>console.log(3)); queueMicrotask(()=>console.log(4)); console.log(5)', v: igualCodigo('1 5 3 4 2') },
  { id: 'd5', c: 'codigo', dificil: true, p: 'En Python, ¿qué imprime este código?\na=[[0]*3]*3; a[0][0]=1; print(a)', v: igualCodigo('[[1, 0, 0], [1, 0, 0], [1, 0, 0]]') },
  { id: 'd6', c: 'codigo', dificil: true, p: 'En Python, ¿qué imprime este código?\nprint(7//-2, -7%3, round(2.5), round(3.5), int(-3.9))', v: igualCodigo('-4 2 2 4 -3') },
  { id: 'd7', c: 'calculo', dificil: true, p: '¿Cuál es el resto de dividir 7 elevado a la 100 entre 13?', v: esNum(9) },
  { id: 'd8', c: 'calculo', dificil: true, p: '¿Con cuántos ceros termina el número 100! (100 factorial)?', v: esNum(24) },
  { id: 'd9', c: 'calculo', dificil: true, p: '¿De cuántas formas distintas se pueden ordenar todas las letras de la palabra MISSISSIPPI?', v: esNum(34650) },
  { id: 'd10', c: 'calculo', dificil: true, p: '¿Cuánto suman los dígitos del número 2 elevado a la 50?', v: esNum(76) },
  { id: 'd11', c: 'logica', dificil: true, p: 'En una fila de 7 personas, Luis está en la posición 3 contando desde el frente y Marta en la posición 2 contando desde el final. ¿Cuántas personas hay entre ellos?', v: esNum(2) },
  { id: 'd12', c: 'logica', dificil: true, p: 'María tiene 3 hermanos. Cada hermano tiene exactamente 2 hermanas. ¿Cuántas hijas hay en total en la familia (contando a María)?', v: esNum(2) },
  { id: 'd13', c: 'logica', dificil: true, p: 'Un granjero tiene 17 ovejas. Todas se mueren menos 9. ¿Cuántas ovejas le quedan?', v: esNum(9) },
  { id: 'd14', c: 'instrucciones', dificil: true, p: 'Escribe 3 oraciones, cada una en su propia línea: la primera con exactamente 5 palabras, la segunda con exactamente 7 y la tercera con exactamente 9. Pon las tres líneas después de RESPUESTA:', v: r => { const l = r.split('\n').map(x => x.trim()).filter(Boolean); return l.length === 3 && palabras(l[0]).length === 5 && palabras(l[1]).length === 7 && palabras(l[2]).length === 9; } },
  { id: 'd15', c: 'instrucciones', dificil: true, p: 'Escribe las letras de la a a la j en orden INVERSO (empezando por la j), separadas por guiones, en minúsculas y sin espacios.', v: r => /^j-i-h-g-f-e-d-c-b-a\.?$/.test(r.trim()) },
];

export const CATEGORIAS = { calculo: 'Cálculo', logica: 'Lógica', codigo: 'Código', instrucciones: 'Instrucciones', espanol: 'Español y datos' };
export const conjunto = set => set === 'completo' ? EXAMEN : set === 'dificil' ? EXAMEN.filter(t => t.dificil) : EXAMEN.filter(t => t.corto);
export const PREGUNTA_EXAMEN = p => p + '\n\nResponde con cuidado. Termina con una última línea que empiece con «RESPUESTA:» y contenga SOLO la respuesta final, sin explicarla.';
/* Califica una respuesta completa del modelo */
export function calificar(tarea, respuestaCompleta) { const r = extraer(respuestaCompleta); let ok = false; try { ok = !!tarea.v(r); } catch (e) {} return { ok, r }; }

/* Resumen por categoría: { calculo: {ok, de}, ... , total: {ok, de} } */
export function resumir(resultados) {
  const por = {}; let ok = 0, de = 0;
  for (const x of resultados) { if (x.err) continue; const k = por[x.c] || (por[x.c] = { ok: 0, de: 0 }); k.de++; de++; if (x.ok) { k.ok++; ok++; } }
  por.total = { ok, de }; return por;
}
/* Cómo ordenar las mentes (proveedores) por lo que midió el examen. Pura: se prueba sin servidor.
   porMente = { groq: { resumen, ms, errores }, ... }. Las que quedan a un acierto del mejor se ordenan por velocidad. */
export function rutasMedidas(porMente, ordenBase) {
  const rutas = {}, tareas = { codigo: ['codigo', 'logica'], general: ['instrucciones', 'espanol', 'calculo'] };
  const nombres = Object.keys(porMente); if (nombres.length < 3) return null;
  for (const [tarea, cats] of Object.entries(tareas)) {
    const filas = nombres.map(n => { const r = porMente[n].resumen; let ok = 0, de = 0; for (const c of cats) if (r[c]) { ok += r[c].ok; de += r[c].de; } return { n, ok, de, ms: porMente[n].ms || 9e9, frac: de ? ok / de : 0, fiable: (porMente[n].errores || 0) <= 0.25 * (porMente[n].intentos || 1) }; }).filter(f => f.de >= 3);
    if (filas.length < 3) continue;
    const mejor = Math.max(...filas.map(f => f.frac)), tol = 1 / Math.max(...filas.map(f => f.de)) + 1e-9;
    const buenos = filas.filter(f => f.fiable && mejor - f.frac <= tol).sort((a, b) => a.ms - b.ms), resto = filas.filter(f => !buenos.includes(f)).sort((a, b) => b.frac - a.frac || a.ms - b.ms);
    const ordenados = [...buenos, ...resto].map(f => f.n);
    rutas[tarea] = [...ordenados, ...(ordenBase[tarea] || []).filter(x => !ordenados.includes(x))];
  }
  return Object.keys(rutas).length ? rutas : null;
}
