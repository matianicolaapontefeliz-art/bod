/* Pruebas del taller de páginas web: node sitio.test.mjs (sin red ni base de datos) */
import assert from 'node:assert';
import { intencionWeb, leerJson, equilibrado, construirSitio, editarSitio, deshacerSitio, datosGuardar, paquete, paqueteSimple, avisos } from './sitio/taller.js';
import { normalizarSitio, renderizar, paleta, contraste, limpiarCss, limpiarHtmlLibre, leerHorarios, aplicarCambios, paraWhatsapp } from './sitio/render.js';
import { ESTILOS, KIT_CSS, KIT_JS } from './sitio/kit.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const tipo = (texto, opc) => (intencionWeb(texto, opc) || {}).tipo || null;

/* ---------- ¿Qué quiere? ---------- */
const NUEVAS = ['hazme una página web para mi panadería Pan de Casa', 'crea una landing para un gimnasio en Santiago', 'necesito un sitio web para mi salón de belleza', 'quiero una tienda en línea para vender ropa de niños', 'hazme un portafolio de fotografía', 'me puedes hacer una web para mi barbería', 'Crea una página para Andariegos Tours con sus excursiones', 'haz un menú digital para mi restaurante La Fonda', 'hazme una página web para mi app de ventas', 'entra a visual studio code y haz una página web para mi colmado'];
for (const t of NUEVAS) ok(tipo(t) === 'nuevo', 'página nueva: ' + t);
const NORMALES = ['cómo hago una página web?', 'explícame qué es una landing', 'hazme una calculadora', 'crea una app de ventas para el colmado', 'hazme un juego en una página web', 'busca en la web el precio del dólar', 'crea una página de inicio de sesión', 'hazme una página web en react con base de datos', 'resume la página 5 del libro', 'qué hora es?', 'hazme un dashboard de mis ventas', 'traduce esta página', '/aprende las páginas web'];
for (const t of NORMALES) ok(tipo(t) === null, 'conversación normal: ' + t);
ok(tipo('hazme una página web profesional y bonita') === 'preguntar', 'sin tema: pregunta de qué es');
ok(tipo('puedes hacer páginas web?') === 'preguntar', 'pregunta de capacidad: pide el negocio');
const resp = intencionWeb('es una heladería que se llama La Nevada, en Gazcue', { esperando: 'hazme una página web' });
ok(resp && resp.tipo === 'nuevo' && resp.pedido.includes('La Nevada') && resp.pedido.includes('hazme una página web'), 'la respuesta a la pregunta arma la página');
for (const t of ['no, déjalo', 'ok', 'qué es eso?', 'después']) ok(tipo(t, { esperando: 'hazme una página' }) === null, 'no insiste si dicen: ' + t);

const CAMBIOS = ['cambia los colores a azul', 'ponle una sección de precios', 'no me gusta la letra', 'quita las opiniones', 'agrega mi número 829-555-1234', 'hazla más moderna', 'la foto de la portada no me gusta', 'haz el título más corto', 'pon fondo oscuro', 'quiero que la página tenga un mapa', 'agrega una página de precios', 'hazme una sección de preguntas', 'puedes ponerle un carrito?', 'haz la página más elegante', 'que diga Abierto los domingos en la portada'];
for (const t of CAMBIOS) ok(tipo(t, { haySitio: true }) === 'editar', 'cambio: ' + t);
const NO_CAMBIOS = ['qué letra usaste?', 'cómo cambio yo los colores?', 'gracias, quedó muy bien', 'pon la alarma a las 8', 'me siento más alegre hoy', 'qué hora es?', 'cuéntame un chiste', 'busca fotos de perros'];
for (const t of NO_CAMBIOS) ok(tipo(t, { haySitio: true }) === null, 'no es cambio: ' + t);
ok(tipo('deshaz el último cambio', { haySitio: true }) === 'deshacer', 'deshacer');
ok(tipo('vuelve como estaba antes', { haySitio: true }) === 'deshacer', 'volver atrás');
ok(tipo('hazme otra página para mi barbería', { haySitio: true }) === 'nuevo', 'otra página con sitio abierto');
ok(tipo('hazme una página para una veterinaria', { haySitio: true }) === 'nuevo', 'página de otro negocio');
ok(tipo('cambia los colores', {}) === null, 'sin página no hay cambios');
const PAN = 'Pan de Casa. Panadería de barrio en Santo Domingo';
ok(tipo('ahora hazme la página de mi colmado', { haySitio: true, negocio: PAN }) === 'nuevo', 'página de otro negocio con «la»');
ok(tipo('haz la página de mi panadería más moderna', { haySitio: true, negocio: PAN }) === 'editar', 'la misma: es un cambio');
ok(tipo('pon un mapa en la página de inicio', { haySitio: true, negocio: PAN }) === 'editar', 'página de inicio es cambio');
for (const t of ['sube la página a internet', 'muéstrame la página', 'abre la página', 'publícala']) ok(tipo(t, { haySitio: true, negocio: PAN }) === null, 'no es cambio: ' + t);
for (const t of ['necesito que me hagas la pagina de mi peluqueria', 'hazme la pagina web de mi colmado', 'me haces una pagina para vender mis bizcochos']) ok(tipo(t) === 'nuevo', 'nueva: ' + t);
ok(tipo('Entra a Visual Studio Code, crea una carpeta y haz una página web profesional') === 'preguntar', 'idea sin negocio: pregunta de qué es');

/* ---------- JSON de la mente ---------- */
ok(leerJson('```json\n{"a":1,}\n```').a === 1, 'cercas y coma sobrante');
ok(leerJson('<pensamiento>x { y }</pensamiento>Aquí va: {"a":[1,2,],"b":"c"} listo').b === 'c', 'texto alrededor');
ok(leerJson('{"a":"línea 1\nlínea 2" // nota\n, /* x */ "b":2}').a === 'línea 1\nlínea 2', 'saltos dentro de cadenas y comentarios');
const cortado = leerJson('{"negocio":"X","secciones":[{"tipo":"portada","titulo":"Hola"},{"tipo":"catalogo","items":[{"nombre":"Pan","pre');
ok(cortado && cortado.secciones.length === 2 && cortado.secciones[1].items[0].nombre === 'Pan', 'JSON cortado a media clave');
ok(leerJson('{"a":1,"b":tru').b === null, 'literal cortado');
ok(Object.keys(leerJson('{"a":{"b":').a).length === 0 && leerJson('{"a":1,"b":').a === 1, 'valor cortado');
ok(leerJson('{"lista":["uno","dos","tr').lista.length === 3, 'cadena cortada dentro de lista');
ok(leerJson('sin json') === null, 'sin JSON');
ok(equilibrado('function a(){ return "}" + \'{\'; } // {') && !equilibrado('function a(){ if (x) {'), 'código cortado');

/* ---------- Colores: siempre se lee ---------- */
for (const colores of [{}, { fondo: '#888888', texto: '#999999', primario: '#aaaaaa' }, { fondo: '#ffffff', texto: '#ffff00', primario: '#ffee00' }, { fondo: '#000000', texto: '#111111', primario: '#000033' }, { fondo: 'rojo', primario: 'x' }, { fondo: '#ff0000', texto: '#00ff00', primario: '#0000ff' }]) {
  for (const e of Object.keys(ESTILOS)) {
    const p = paleta(colores, e);
    ok(contraste(p.texto, p.fondo) >= 7 && contraste(p['sobre-primario'], p.primario) >= 4.5 && contraste(p['tinta-primario'], p.fondo) >= 4.5 && contraste(p['sobre-oscuro'], p.oscuro) >= 7 && contraste(p['tinta-oscura'], p.oscuro) >= 4.5, 'contraste ' + e + ' ' + JSON.stringify(colores));
  }
}

/* ---------- Página: enlaces, ids y seguridad ---------- */
const PLAN = {
  negocio: 'Pan <de> "Casa"', estilo: 'cálido', colores: { primario: '#a4461d' }, patron: 'puntos', horarios: [{ dias: 'Lunes a sábado', horas: '6:30 a. m. – 8:00 p. m.' }],
  fotos: [{ id: 'portada', que: 'fresh bread on a wooden table' }, { id: 'f1', que: 'bakery counter' }],
  secciones: [
    { tipo: 'hero', titulo: 'Pan caliente', variante: 'dividida', foto: 'portada', boton: { texto: 'Pedir', enlace: '#no-existe' }, boton2: { texto: 'Ver menú' } },
    { tipo: 'menu', id: 'menu', carrito: true, items: [{ nombre: 'Pan de agua', precio: 12, foto: 'f1' }, { nombre: '<img src=x onerror=alert(1)>', precio: 'RD$60' }] },
    { tipo: 'faq', id: 'contacto', items: [{ pregunta: '¿Envían?', respuesta: 'Sí' }] },
    { tipo: 'libre', id: 'extra', html: '<div id="menu" class="x" style="color:red" onclick="a()"><script>alert(1)</script><a href="javascript:alert(1)">x</a><span id="cotizador">ok</span></div>' },
    { tipo: 'ubicacion' },
    { tipo: 'contacto', campos: ['Nombre', { nombre: 'Teléfono' }] },
  ],
};
const s = normalizarSitio(PLAN, { pedido: 'mi whatsapp es 829-111-2222' });
const archivos = renderizar({ ...s, carpeta: 'web-pan' });
const html = archivos.find(a => a.ruta === 'index.html').contenido;
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
ok(ids.length === new Set(ids).size, 'sin ids repetidos: ' + ids.join());
for (const m of html.matchAll(/href="#([^"]*)"/g)) ok(!m[1] || ids.includes(m[1]), 'enlace interno válido: #' + m[1]);
ok(!/<script>alert|onerror=alert\(1\)>|onclick=|javascript:alert|style="color:red"/.test(html), 'nada peligroso en el HTML');
ok(html.includes('wa.me/18291112222'), 'usa el WhatsApp del pedido');
ok(html.includes('id="cotizador"') && html.includes('data-agregar') && html.includes('data-horarios'), 'ids propios, carrito y horario');
ok(html.includes('Pan &lt;de&gt; &quot;Casa&quot;'), 'nombre escapado');
ok(/<h1>[^<]+<\/h1>/.test(html) && (html.match(/<h1>/g) || []).length === 1, 'un solo h1');
ok(s.fotos.length === 2 && s.fotos[0].formato === 'cuadrada', 'fotos');
ok(s.menu.length <= 5, 'menú corto');
ok(archivos.find(a => a.ruta === 'css/marca.css').contenido.includes('radial-gradient'), 'fondo decorativo');
const s2 = normalizarSitio(datosGuardar(s));
ok(renderizar({ ...s2, carpeta: 'web-pan' }).find(a => a.ruta === 'index.html').contenido === html, 'guardar y volver a armar da la misma página');
ok(normalizarSitio({}).secciones.length === 2, 'un plan vacío aún da portada y contacto');
ok(paraWhatsapp('(809) 555 1234') === '18095551234' && paraWhatsapp('123') === '', 'teléfonos');
ok(leerHorarios([{ dias: 'Lunes a viernes', horas: '8:00 a. m. a 6:00 p. m.' }])[0].d.length === 5, 'horario de lunes a viernes');
ok(leerHorarios([{ dias: 'Viernes a domingo', horas: '5pm - 1am' }])[0].d.join() === '5,6,0', 'rango que pasa el fin de semana');

/* ---------- CSS y HTML del modelo ---------- */
const css = limpiarCss('.menu{display:none} .tarjeta{color:#f00;border-radius:4px;position:fixed} body{overflow:hidden} h2{color:var(--primario);letter-spacing:.02em} @import url(x); .a{width:2000px} @media (max-width:600px){.b{gap:2px}} @keyframes x{from{opacity:0}to{opacity:1}}');
ok(!/display:none|#f00|position:fixed|overflow|@import|2000px|\.menu/.test(css), 'CSS peligroso fuera: ' + css);
ok(css.includes('border-radius:4px') && css.includes('var(--primario)') && css.includes('@media') && css.includes('@keyframes'), 'CSS bueno se queda');
ok(!limpiarHtmlLibre('<iframe src=x></iframe><p onload=x>a</p>').includes('iframe'), 'sin iframes');
ok(!KIT_CSS.includes('`') && KIT_JS.includes('parte(') , 'kit sano');
new Function(KIT_JS); n++;

/* ---------- Construir y editar con una mente de mentira ---------- */
const respuestas = ['no sé', '```json\n' + JSON.stringify({ negocio: 'El Corte Fino', estilo: 'fuerte', fotos: [{ id: 'portada', que: 'barber shop' }], secciones: [{ tipo: 'portada', titulo: 'Tu corte', foto: 'portada' }, { tipo: 'catalogo', items: [{ nombre: 'Fade', precio: 'RD$500' }] }, { tipo: 'contacto' }], funcion_especial: 'cotizador' }) + '\n```'];
const pedidas = [];
const llamar = async (m, o) => { pedidas.push(o.mente); return { texto: respuestas.shift(), modelo: 'falsa' }; };
const { sitio } = await construirSitio({ pedido: 'hazme una página para mi barbería', llamar, di: () => {}, sufijo: 'abc' });
ok(sitio.carpeta === 'web-el-corte-fino-abc' && pedidas.length === 2 && pedidas[0] === 'cerebras' && pedidas[1] === 'groq', 'reintenta con otra mente: ' + pedidas);
ok(avisos(sitio, 'hazme una página').some(a => a.includes('número de ejemplo')) && avisos(sitio, 'hazme una página').some(a => a.includes('precios')), 'avisa lo que es de ejemplo');
ok(!avisos(sitio, 'los cortes cuestan RD$500').some(a => a.includes('precios')), 'no avisa si dio precios');
const p = paquete(sitio);
ok(p.visibles.map(a => a.ruta).join() === 'web-el-corte-fino-abc/index.html,web-el-corte-fino-abc/css/marca.css', 'archivos visibles');
ok(p.ocultos.some(a => a.ruta.endsWith('css/base.css')) && p.ocultos.some(a => a.ruta.endsWith('sitio.json')) && p.fotos[0].nueva && p.fotos[0].reserva.startsWith('<svg'), 'archivos aparte y fotos');
const simple = paqueteSimple(sitio);
ok(simple.some(a => a.ruta.endsWith('img/portada.svg')) && simple.find(a => a.ruta.endsWith('index.html')).contenido.includes('img/portada.svg'), 'versión para la app vieja');
const cambios = { resumen: 'Puse fondo claro y una galería', colores: { fondo: '#ffffff', texto: '#111111' }, secciones: [{ tipo: 'galeria', id: 'galeria', despues: 'inicio', titulo: 'Trabajos', fotos: ['g1', 'g2'] }], fotos: [{ id: 'g1', que: 'haircut' }, { id: 'g2', que: 'beard' }], quitar: [] };
const ed = await editarSitio({ sitio: datosGuardar(sitio), pedido: 'pon fondo claro y una galería', llamar: async () => ({ texto: JSON.stringify(cambios) }), di: () => {} });
ok(ed.sitio.secciones[1].tipo === 'galeria' && ed.sitio.carpeta === sitio.carpeta && ed.sitio.estilo === 'fuerte', 'edita sin perder lo demás');
const p2 = paquete(ed.sitio, datosGuardar(sitio));
ok(p2.fotos.filter(f => f.nueva).map(f => f.id).join() === 'g1,g2', 'solo crea las fotos nuevas');
const nada = await editarSitio({ sitio: datosGuardar(sitio), pedido: 'x', llamar: async () => ({ texto: '{"resumen":""}' }), di: () => {} });
ok(nada.sitio === null, 'si no entiende el cambio, no toca nada');
ok(deshacerSitio(datosGuardar(sitio)).secciones.length === sitio.secciones.length, 'deshacer');
ok(aplicarCambios(datosGuardar(sitio), { quitar: ['inicio', 'catalogo'] }).secciones.some(x => x.tipo === 'portada'), 'la portada no se quita');
await assert.rejects(construirSitio({ pedido: 'x', llamar: async () => ({ texto: '{}' }), di: () => {} })); n++;

console.log('Todo bien: ' + n + ' comprobaciones');
