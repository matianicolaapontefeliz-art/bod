/* El taller de páginas web de XIOM.IA: entiende el pedido (nueva, cambio o deshacer), le pide el plan a una mente,
   lo valida y prepara los archivos. No toca la base ni la red: quien lo llama le pasa «llamar» (la mente) y «di» (lo que se ve). */
import { ESTILOS, NOMBRES_ICONOS } from './kit.js';
import { normalizarSitio, renderizar, fotoDeRespaldo, aplicarCambios, sitioParaGuardar, limpiarHtmlLibre, idDe, PATRONES } from './render.js';

const sinAcentos = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const normalizar = t => sinAcentos(t).toLowerCase().replace(/\s+/g, ' ').trim();

/* ---------- ¿Qué quiere? ---------- */
const CREAR = /\b(crea|crear|cree|haz|hacer|hagas|haga|construye|construir|disena|disenar|arma|armar|genera|generar)(me|nos|le)?\b|\b(necesito|quiero|quisiera|ocupo|puedes hacer|podrias hacer|me haces)\b/;
const COSA = /\b(paginas? web|sitios? web|pagina de aterrizaje|landing( page)?|paginas?|paginita|sitios?|portafolio|tienda (en linea|online|virtual)|catalogo (en linea|online|digital|web)|menu (digital|en linea|online|web)|(una|mi|otra) web|web (para|de) (mi|un|una))\b/;
const NO_SITIO = /\b(pagina \d+|pagina (numero|#)|resumen|resume|resumeme|traduce|traduceme|investiga|busca|buscame|lee|analiza|revisa|(pagina|pantalla) de (inicio de sesion|login|registro|configuracion|administracion|admin|error|carga)|login|con base de datos|backend|servidor|php|wordpress|shopify|react|vue|angular|next\.?js|django|flask|laravel|en python|con python|en rust|extension de)\b/;
const ES_APP = /\b(juego|jueguito|calculadora|app|aplicacion|sistema|programa|convertidor|conversor|cronometro|temporizador|reloj|lista de tareas|dashboard|tablero|chatbot|bot|presentacion|diapositivas)\b/;
const WEB_DE_APP = /\b(pagina|sitio|web|landing)( web)? (para|de) (mi|un|una|el|la|mis)? ?(juego|app|aplicacion|sistema|programa|bot)\b/;
const PREGUNTA_DUDA = /\b(explica|explicame|ensename|dime como|como (hago|se hace|hacer|creo|puedo|funciona|cambio|subo|publico)|diferencia entre|que es (un|una|el|la)|para que sirve)\b/;
const REFERENCIA = /\b(la|mi|esa|esta|nuestra) (pagina|web|paginita)\b|\b(el|mi|ese|este|nuestro|al|del) sitio\b/;
const CAMBIO = /\b(cambi(a|e|ar)|pon(er|ga)?|agreg(a|ar|ue)|anad(e|a|ir)|inclu(ye|ya|ir)|quit(a|e|ar)|borr(a|e|ar)|elimin(a|e|ar)|modific(a|ar)|actualiz(a|ar)|arregl(a|e|ar)|corrige|corregir|mejor(a|e|ar)|haz|hacer|sub(e|ir)|baj(a|e|ar)|agrand(a|ar)|achic(a|ar)|centr(a|ar)|muev(e|a)|mover|us(a|ar)|sustitu(ye|ir)|reemplaz(a|ar)|dej(a|ar)|muestr(a|e)|mostrar|ocult(a|ar)|resalt(a|ar))(le|lo|la|les|los|las|me|nos|melo|mela|selo|sela)?\b|\b(quiero|necesito|hazle)\b/;
const PARTE = /\b(pagina|sitio|web|color|colores|letra|letras|fuente|tipografia|titulo|titulos|texto|textos|boton|botones|foto|fotos|imagen|imagenes|seccion|secciones|menu|encabezado|cabecera|header|pie|footer|portada|hero|precio|precios|producto|productos|servicio|servicios|plato|platos|opiniones|opinion|testimonio|testimonios|pregunta|preguntas|faq|formulario|mapa|horario|horarios|direccion|numero|whatsapp|telefono|logo|nombre|lema|eslogan|fondo|diseno|estilo|galeria|carrito|contacto|ubicacion|tarjeta|tarjetas|plan|planes|equipo|nosotros|envio|envios|delivery|pasos|catalogo|viajes|tours|habitaciones|clases|cursos|tratamientos|promocion|oferta|descuento)\b/;
const GUSTO = /\b(no me gusta|no me convence|esta (muy )?(fea|feo|simple|basica|basico|vacia|vacio|aburrida|aburrido|rara|raro|mal|desordenada)|se ve (fea|feo|mal|rara|raro|basica|basico|vacia|vacio)|mas (moderna|moderno|elegante|bonita|bonito|profesional|colorida|colorido|sencilla|sencillo|seria|serio|alegre|oscura|oscuro|clara|claro|grande|pequena|pequeno|llamativa|llamativo|limpia|limpio|lujosa|divertida)|modo (oscuro|claro)|tema (oscuro|claro)|que diga|que se llame|ahora se llama)\b/;
const PUBLICAR = /\b(publica|publicar|publicala|subela|subirla|a internet|hosting|dominio|netlify|vercel|github)\b/;
const SOLO_VER = /^(muestrame|ensename|abre|abreme|abrir|quiero ver|dejame ver|donde (esta|quedo))\b/;
const DE_NEGOCIO = /\b(?:pagina|paginita|sitio|web)(?: web)? (?:de|para) (?:mi|mis|un|una|el|la) ([a-z0-9ñ]+)/;
const DESHACER = /\b(deshaz|deshacer|deshazlo|vuelve (a )?(como|a la|la) (estaba|anterior)|regresa (el cambio|al anterior|como estaba)|como estaba antes|quita el ultimo cambio|revierte)\b/;
const NEGACION = /^(no|nah|despues|luego|olvidalo|olvida|cancela|cancelar|nada|deja|dejalo|si|ok|okay|dale|claro|va|gracias|bien|perfecto)\b[.!]*$|^(no|despues|luego|olvidalo|olvida|cancela|dejalo)\b/;
const RELLENO = new Set(('una un unos unas para de del la las los el mi mis su sus con y o en por que me te se al a lo le pagina paginas paginita web sitio sitios landing page tienda linea online virtual portafolio catalogo menu digital crea creame crear cree haz hazme hacer haceme construye construir disena disenar arma armar genera necesito quiero quisiera ocupo puedes podrias hagas hagame nueva nuevo otra otro bonita bonito profesional moderna moderno completa completo buena bueno increible espectacular mejor linda lindo chula chulo nivel favor porfa porfavor gracias hola xiom bod ahora ya entra abre visual studio code vscode carpeta dentro proyecto simple sencilla sencillo rapida rapido tenga algo').split(' '));
export const temaDe = n => n.replace(/[^a-z0-9ñ ]/g, ' ').split(' ').filter(w => w.length > 2 && !RELLENO.has(w));

const esPregunta = (original, n) => PREGUNTA_DUDA.test(n) || (/\?\s*$/.test(original) && /^¿?\s*(que|cual|cuales|como|por que|donde|cuando|cuanto)\b/.test(n));
function pideSitio(n) { return CREAR.test(n) && COSA.test(n) && !NO_SITIO.test(n) && !(ES_APP.test(n) && !WEB_DE_APP.test(n)) && !/\bque (la|mi|esa) (pagina|web)\b/.test(n); }
function pideCambio(n) {
  if (DESHACER.test(n)) return 'deshacer';
  if (PUBLICAR.test(n) || SOLO_VER.test(n)) return '';
  const gusto = GUSTO.test(n) && (PARTE.test(n) || REFERENCIA.test(n) || /^(hazla|hazlo|ponla|ponlo|quiero que|no me gusta|no me convence|se ve|esta|mas|que sea|que diga)\b/.test(n));
  return (CAMBIO.test(n) && PARTE.test(n)) || gusto || (REFERENCIA.test(n) && (CAMBIO.test(n) || GUSTO.test(n))) ? 'editar' : '';
}

/* Devuelve { tipo: 'nuevo' | 'preguntar' | 'editar' | 'deshacer', pedido } o null (conversación normal) */
export function intencionWeb(pregunta, { haySitio = false, esperando = '', negocio = '' } = {}) {
  const original = String(pregunta || '').trim();
  if (!original || original.length > 4000 || original.startsWith('/') || original.includes('```')) return null;
  const n = normalizar(original);
  if (esPregunta(original, n)) return null;
  if (pideSitio(n)) {
    const tema = temaDe(n);
    /* «la página de mi colmado» cuando la abierta es de otra cosa también es una página nueva */
    const de = n.match(DE_NEGOCIO), otroNegocio = !!de && !PARTE.test(de[1]) && !/^(inicio|principal|arriba|abajo|internet|celular|compu|computadora)$/.test(de[1]) && !GUSTO.test(n) && !!negocio && !normalizar(negocio).includes(de[1].replace(/s$/, ''));
    const nuevaDeVerdad = tema.some(w => !PARTE.test(w)) && (otroNegocio || !REFERENCIA.test(n) || /\b(otra|nueva|otro|nuevo)\b/.test(n));
    if (haySitio && !nuevaDeVerdad) { const c = pideCambio(n); if (c) return { tipo: c, pedido: original }; }
    if (!tema.length) return { tipo: 'preguntar', pedido: original };
    return { tipo: 'nuevo', pedido: original };
  }
  if (haySitio) { const c = pideCambio(n); if (c && !NO_SITIO.test(n.replace(/\b(revisa|lee|busca)\b/g, ''))) return { tipo: c, pedido: original }; }
  if (esperando && !NEGACION.test(n) && !/\?/.test(original) && n.length > 2 && !(CREAR.test(n) && ES_APP.test(n)))
    return { tipo: 'nuevo', pedido: esperando + '\n' + original };
  return null;
}

export const PREGUNTA_NEGOCIO = '¡Claro! Cuéntame de la página en un solo mensaje: **nombre del negocio**, **qué vendes o qué haces**, tu **WhatsApp** y **dónde estás**. Si tienes colores, precios u horario, mejor; si no, los escojo yo. Con eso te la armo.';

/* ---------- Leer el JSON aunque venga con adornos o cortado ---------- */
export function leerJson(texto) {
  let t = String(texto || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<pensamiento>[\s\S]*?<\/pensamiento>/gi, '');
  const f = t.match(/```(?:json|jsonc|javascript|js)?[ \t]*\n([\s\S]*?)(?:```|$)/i); if (f && f[1].includes('{')) t = f[1];
  const i = t.indexOf('{'); if (i < 0) return null;
  let out = '', enCadena = false; const pila = [];
  for (let k = i; k < t.length; k++) {
    const c = t[k];
    if (enCadena) {
      if (c === '\\') { out += c + (t[k + 1] || ''); k++; continue; }
      if (c === '\n') { out += '\\n'; continue; }
      if (c === '\r') continue;
      if (c === '\t') { out += '\\t'; continue; }
      if (c === '"') enCadena = false;
      out += c; continue;
    }
    if (c === '"') { enCadena = true; out += c; continue; }
    if (c === '/' && t[k + 1] === '/') { while (k < t.length && t[k] !== '\n') k++; continue; }
    if (c === '/' && t[k + 1] === '*') { const fin = t.indexOf('*/', k + 2); k = fin < 0 ? t.length : fin + 1; continue; }
    if (c === '{' || c === '[') pila.push(c === '{' ? '}' : ']');
    if (c === '}' || c === ']') { out = out.replace(/,\s*$/, '') + c; pila.pop(); if (!pila.length) break; continue; }
    out += c;
  }
  if (enCadena) out += '"';
  if (pila.length) { /* se cortó: se quita lo que quedó a medias y se cierra */
    out = out.replace(/\\$/, '');
    if (pila[pila.length - 1] === '}') out = out.replace(/([{,])\s*"(?:[^"\\]|\\.)*"\s*$/, '$1');
    out = out.replace(/,\s*"(?:[^"\\]|\\.)*"\s*:\s*$/, '').replace(/\{\s*"(?:[^"\\]|\\.)*"\s*:\s*$/, '{').replace(/([:\[,])\s*(t|tr|tru|f|fa|fal|fals|n|nu|nul|-)$/, '$1 null').replace(/(\d)\.$/, '$1').replace(/:\s*$/, ': null').replace(/,\s*$/, '');
    out += pila.reverse().join('');
  }
  try { return JSON.parse(out); } catch (e) { return null; }
}
const bloqueDe = t => { const m = String(t || '').match(/```[a-z]*[ \t]*\n([\s\S]*?)(?:```|$)/i); return (m ? m[1] : String(t || '')).replace(/<\/?script[^>]*>/gi, '').trim(); };
/* ¿Las llaves, corchetes y paréntesis cierran? (si no, el código vino cortado) */
export function equilibrado(js) {
  const abre = { '{': '}', '(': ')', '[': ']' }, pila = []; let com = '';
  for (let i = 0; i < js.length; i++) {
    const c = js[i];
    if (com) { if (c === '\\') { i++; continue; } if (c === com || (com === '\n' && c === '\n')) com = ''; else if (com === '*' && c === '*' && js[i + 1] === '/') { com = ''; i++; } continue; }
    if (c === '"' || c === "'" || c === '`') com = c;
    else if (c === '/' && js[i + 1] === '/') com = '\n';
    else if (c === '/' && js[i + 1] === '*') { com = '*'; i++; }
    else if (abre[c]) pila.push(abre[c]);
    else if (c === '}' || c === ')' || c === ']') { if (pila.pop() !== c) return false; }
  }
  return !pila.length && (!com || com === '\n');
}

/* ---------- Lo que se le pide a la mente ---------- */
const FORMAS = `portada {"tipo":"portada","variante":"foto|dividida|centrada","titulo":"máx. 8 palabras, concreto","texto":"1-2 frases","foto":"id","boton":{"texto":""},"boton2":{"texto":""},"datos":["2-3 datos cortos"]}
catalogo (menú, productos o servicios) {"tipo":"catalogo","id":"menu","nav":"Menú","titulo":"","texto":"","variante":"tarjetas|carta|filas|lista","carrito":true solo si se venden cosas,"items":[{"nombre":"","texto":"","precio":"RD$","foto":"id","icono":"","categoria":"","etiqueta":""}]}
nosotros {"tipo":"nosotros","titulo":"","parrafos":[""],"puntos":[""],"foto":"id"}
pasos {"tipo":"pasos","titulo":"","items":[{"titulo":"","texto":""}]}
galeria {"tipo":"galeria","titulo":"","fotos":["id"]}
preguntas {"tipo":"preguntas","titulo":"","items":[{"p":"","r":""}]}
planes {"tipo":"planes","titulo":"","planes":[{"nombre":"","precio":"","periodo":"","incluye":[""],"destacado":true}]}
testimonios {"tipo":"testimonios","titulo":"","items":[{"texto":"","nombre":"","detalle":""}]} (SOLO con opiniones reales que la persona escribió)
ubicacion {"tipo":"ubicacion","titulo":"","texto":""}
llamada {"tipo":"llamada","titulo":"","texto":"","boton":{"texto":""}}
contacto {"tipo":"contacto","titulo":"","texto":"","campos":[{"nombre":"","tipo":"texto|telefono|correo|fecha|hora|numero|largo|lista","opciones":[""]}],"boton":""}
libre (solo si nada de lo anterior sirve) {"tipo":"libre","id":"especial","titulo":"","html":"HTML sin scripts ni estilos"}`;
const LISTA_ESTILOS = Object.entries(ESTILOS).map(([k, e]) => k + ' (' + e.para.split(', ').slice(0, 4).join(', ') + ')').join('; ');

export function mensajesNuevo({ pedido, ficha = '', contexto = '', notas = [], reglas = [] }) {
  const sistema = `Eres XIOM.IA, director de arte y redactor de páginas web para negocios de República Dominicana. Tú PLANEAS la página; el programa la construye (menú, diseño adaptable al celular, formulario a WhatsApp, carrito y galería ya están hechos).
Responde SOLO con un objeto JSON válido, sin texto antes ni después:
{"negocio":"","lema":"","descripcion":"1 frase","estilo":"","colores":{"fondo":"#rrggbb","texto":"#rrggbb","primario":"#rrggbb","acento":"#rrggbb"},"patron":"${PATRONES.join('|')}","whatsapp":"","direccion":"","horarios":[{"dias":"Lunes a sábado","horas":"8:00 a. m. – 6:00 p. m."}],"accion":{"texto":"texto corto del botón principal"},"fotos":[{"id":"","que":"","alt":""}],"secciones":[]}
estilo (el que le va al negocio): ${LISTA_ESTILOS}.
colores: los que pidió; si no pidió, una paleta propia con carácter (no la de siempre). El fondo claro o muy oscuro, nunca intermedio.
secciones: de 5 a 8, en el orden que más convenza. La primera "portada" y la última "contacto". Formas:
${FORMAS}
icono (para items sin foto): ${NOMBRES_ICONOS.join(', ')}.
REGLAS
- Español de aquí, concreto y del negocio: nombres de platos o servicios reales, frases cortas y con gracia. Prohibido «bienvenidos a», «soluciones innovadoras», «calidad y excelencia», lorem ipsum.
- No inventes hechos: ni años, premios, cifras, reseñas, dirección, teléfono u horario que no te dieron (déjalos vacíos). Precios: solo los que dieron; si falta alguno, deja "precio":"". Nada de testimonios, cifras, descuentos, envíos ni garantías que no dijeron: el programa borra lo inventado.
- fotos: máximo 5. "que" en INGLÉS y específico (qué se ve, la luz, el encuadre), sin letras ni logos. Foto en la portada y en lo que más se vende; no todo necesita foto.
- Si piden algo interactivo especial (cotizador, calculadora, cuenta regresiva…), agrega "funcion_especial":"qué hace" y una sección libre con su formulario (usa id y class propios).`;
  const usuario = 'PEDIDO: ' + pedido + (ficha ? '\n\n' + ficha : '')
    + (contexto ? '\n\nLO QUE DIJO ANTES EN ESTA CHARLA (úsalo si es del mismo negocio):\n' + contexto.slice(-2500) : '')
    + (notas.length ? '\n\nDATOS QUE TENGO GUARDADOS (úsalos SOLO si son de este negocio; nunca pongas datos personales de otra cosa):\n- ' + notas.join('\n- ').slice(0, 1500) : '')
    + (reglas.length ? '\n\nREGLAS QUE APRENDÍ (cúmplelas):\n- ' + reglas.join('\n- ').slice(0, 800) : '');
  return [{ role: 'system', content: sistema }, { role: 'user', content: usuario }];
}

export function mensajesEditar({ sitio, pedido, reglas = [] }) {
  const { marca, extraJs, carpeta, dicho, ficha, esperando, fotosUrl, ...plan } = sitio;
  const sistema = `Eres XIOM.IA y editas una página que ya hiciste. Te doy su plan (JSON) y el cambio que piden. Responde SOLO un JSON con LO QUE CAMBIA (omite lo demás):
{"resumen":"una frase de lo que cambiaste","negocio":"","lema":"","estilo":"","colores":{"fondo":"#rrggbb","texto":"#rrggbb","primario":"#rrggbb","acento":"#rrggbb"},"patron":"","whatsapp":"","direccion":"","horarios":[{"dias":"","horas":""}],"accion":{"texto":""},"secciones":[cada sección que cambia, COMPLETA y con su "id"; si es nueva añade "despues":"id"],"quitar":["id"],"orden":["id","id"],"fotos":[{"id":"nuevo-id","que":"in English","alt":""}],"css":"","funcion_especial":""}
Estilos: ${LISTA_ESTILOS}. patron: ${PATRONES.join(', ')}.
Formas de sección:
${FORMAS}
- Para cambiar una foto, crea una con un id NUEVO y úsala en la sección. «Modo oscuro» = fondo muy oscuro y texto claro.
- "css" solo para detalles de diseño que no se logren de otra forma: reglas sobre las clases de la página, usando var(--primario), var(--texto), var(--fondo), var(--superficie); nunca un color suelto en "color".
- No inventes datos del negocio. Si no entiendes el cambio, responde {"resumen":""}.`;
  return [{ role: 'system', content: sistema }, { role: 'user', content: 'PLAN ACTUAL:\n' + JSON.stringify(plan) + '\n\nCAMBIO QUE PIDE: ' + pedido + (reglas.length ? '\nREGLAS QUE APRENDÍ: ' + reglas.join(' · ').slice(0, 600) : '') }];
}

/* ---------- Construir y editar ---------- */
const sirve = p => p && typeof p === 'object' && Array.isArray(p.secciones) && p.secciones.length >= 2;

async function pedirJson(llamar, mensajes, valido, di, max) {
  /* Cerebras tiene sitio de sobra para un plan entero; si falla o responde mal, lo intenta otra mente */
  const intentos = [{ max, tarea: 'codigo', mente: 'cerebras' }, { max, tarea: 'general', mente: 'groq' }, { max, tarea: 'general', mente: 'gemini' }];
  let msgs = mensajes, ultimo = '';
  for (let k = 0; k < intentos.length; k++) {
    let r;
    try { r = await llamar(msgs, intentos[k]); } catch (e) { ultimo = e.message; continue; }
    const j = leerJson(r.texto);
    if (valido(j)) return { json: j, modelo: r.modelo || '' };
    ultimo = 'la respuesta no traía el plan completo';
    if (k < intentos.length - 1) di('_(El plan llegó incompleto; lo pido otra vez.)_\n');
    msgs = [mensajes[0], { role: 'user', content: mensajes[1].content + '\n\nIMPORTANTE: responde SOLO el JSON completo y válido, sin nada más.' }];
  }
  throw new Error(ultimo || 'ninguna mente respondió');
}

async function funcionEspecial(s, descripcion, llamar, di) {
  const libre = s.secciones.find(x => x.tipo === 'libre' && x.html);
  if (!libre || !descripcion) return;
  di('⚙️ Programo la función especial…\n');
  try {
    const r = await llamar([{ role: 'system', content: 'Escribe SOLO JavaScript en un bloque ```javascript, sin explicaciones. Sin librerías, sin alert(), sin fetch(). Revisa que cada elemento exista antes de usarlo. Textos en español, dinero como RD$1,500.' },
      { role: 'user', content: 'FUNCIÓN: ' + String(descripcion).slice(0, 600) + '\nHTML de la sección (ya está en la página):\n' + limpiarHtmlLibre(libre.html).slice(0, 4000) }], { max: 3000, tarea: 'codigo', mente: 'cerebras' });
    const js = bloqueDe(r.texto);
    if (js.length > 40 && js.length < 15000 && equilibrado(js)) s.extraJs = "/* Función especial de esta página */\n(function () {\ntry {\n" + js + "\n} catch (e) { console.error('Función especial:', e); }\n})();\n";
    else di('_(La función especial vino cortada; la página queda lista sin ella y la puedo intentar de nuevo si me lo pides.)_\n');
  } catch (e) { di('_(No pude programar la función especial ahora: ' + String(e.message).slice(0, 100) + '.)_\n'); }
}

export async function construirSitio({ pedido, ficha = '', contexto = '', notas = [], reglas = [], llamar, di, sufijo = '' }) {
  di('🎨 Pienso el diseño y escribo el contenido…\n');
  const { json: plan, modelo } = await pedirJson(llamar, mensajesNuevo({ pedido, ficha, contexto, notas, reglas }), sirve, di, 6000);
  const s = normalizarSitio(plan, { pedido: pedido + '\n' + contexto });
  s.carpeta = ('web-' + idDe(s.negocio, 'sitio').slice(0, 24)).replace(/-+$/, '') + (sufijo ? '-' + sufijo : '');
  await funcionEspecial(s, plan.funcion_especial, llamar, di);
  return { sitio: s, modelo };
}

export async function editarSitio({ sitio, pedido, reglas = [], llamar, di }) {
  di('✏️ Hago el cambio en tu página…\n');
  const valido = j => j && typeof j === 'object' && Object.keys(j).length > 0;
  const { json: cambios, modelo } = await pedirJson(llamar, mensajesEditar({ sitio, pedido, reglas }), valido, di, 5000);
  const sinCambios = Object.keys(cambios).every(k => k === 'resumen' || cambios[k] === '' || cambios[k] == null || (Array.isArray(cambios[k]) && !cambios[k].length));
  if (sinCambios) return { sitio: null, modelo, resumen: '' };
  const s = normalizarSitio(aplicarCambios(sitio, cambios), { pedido });
  s.carpeta = sitio.carpeta;
  if (cambios.funcion_especial) await funcionEspecial(s, cambios.funcion_especial, llamar, di);
  return { sitio: s, modelo, resumen: String(cambios.resumen || '').slice(0, 300) };
}

export function deshacerSitio(anterior) {
  const s = normalizarSitio(anterior);
  s.carpeta = anterior.carpeta;
  return s;
}

/* ---------- Entrega ---------- */
export function datosGuardar(s) { return JSON.parse(sitioParaGuardar(s)); }

/* archivos visibles (van escritos en la respuesta), ocultos (los manda aparte) y fotos a crear */
export function paquete(s, previo = null) {
  const todos = renderizar(s).map(a => ({ ruta: s.carpeta + '/' + a.ruta, contenido: a.contenido }));
  const visibles = todos.filter(a => /\/(index\.html|css\/marca\.css)$/.test(a.ruta));
  const antes = new Map(((previo && previo.fotos) || []).map(f => [f.id, f.que]));
  const fotos = s.fotos.map((f, i) => ({ id: f.id, ruta: s.carpeta + '/img/' + f.id + '.jpg', prompt: f.que, formato: f.formato, nueva: !previo || antes.get(f.id) !== f.que, reserva: fotoDeRespaldo(s, f.id, i) }));
  return { visibles, ocultos: todos.filter(a => !visibles.includes(a)), fotos };
}

/* Para una app sin la actualización (no sabe crear fotos): dibujos de respaldo y todo escrito en la respuesta */
export function paqueteSimple(s) {
  const conSvg = { ...s, fotoSvg: s.fotos.map(f => f.id) };
  const todos = renderizar(conSvg).map(a => ({ ruta: s.carpeta + '/' + a.ruta, contenido: a.contenido }));
  return [...todos, ...s.fotos.map((f, i) => ({ ruta: s.carpeta + '/img/' + f.id + '.svg', contenido: fotoDeRespaldo(s, f.id, i) }))];
}

const NOMBRE_SECCION = { portada: 'Portada', catalogo: 'Catálogo', nosotros: 'Nosotros', pasos: 'Cómo funciona', galeria: 'Galería', testimonios: 'Opiniones', preguntas: 'Preguntas', planes: 'Precios', ubicacion: 'Ubicación', llamada: 'Oferta', contacto: 'Contacto', libre: 'Especial' };
export const listaSecciones = s => s.secciones.map(x => (x.tipo === 'portada' ? 'Portada' : x.nav || NOMBRE_SECCION[x.tipo])).join(' · ');

export function avisos(s, dicho = '') {
  const a = [];
  if (s.numeroEjemplo) a.push('Puse un **número de ejemplo** (809-555-0100): dime tu WhatsApp.');
  const conPrecios = s.secciones.some(x => (x.items || []).some(i => i.precio) || (x.planes || []).some(p => p.precio));
  if (conPrecios && !/(rd\$|\$\s?\d|\bpesos?\b|\d\s*pesos)/i.test(dicho)) a.push('Los **precios son de ejemplo**: pásame los tuyos.');
  if (s.secciones.some(x => x.tipo === 'testimonios' && x.ejemplo)) a.push('Las **opiniones son de ejemplo** (la página lo dice): cámbialas por las reales.');
  if (s.secciones.some(x => x.tipo === 'ubicacion')) {
    if (!s.direccion) a.push('Falta tu **dirección**.');
    if (!s.horarios.length) a.push('Falta tu **horario**.');
  }
  return a;
}

export const bloque = a => '\n```archivo: ' + a.ruta + '\n' + a.contenido.replace(/```/g, '` ` `') + '\n```\n';
