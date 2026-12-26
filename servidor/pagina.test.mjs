/* Pruebas de pagina.js: la IA que da estilo y programa ve la página ENTERA, y ningún botón apunta a la nada.  Uso: node pagina.test.mjs */
import assert from 'node:assert'; import { esqueleto, arreglarEnlaces, enlazarArchivos, clasesDe, idsDe } from './pagina.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const igual = (a, b, m) => { assert.deepStrictEqual(a, b, m); n++; };

/* Una página larga: lo que está al final también tiene que verse */
const tarjeta = i => `<article class="card card--${i % 3 ? 'normal' : 'destacada'}" id="plato-${i}"><img src="foto:pizza" alt="Plato ${i}" class="card__img"><h3 class="card__title">Plato número ${i} de la casa</h3><p class="card__text">Un texto bastante largo que describe el plato con todos sus ingredientes y su historia, para que ocupe lugar.</p><a class="btn btn--sm" href="#pedido" data-plato="${i}">Pedir</a></article>`;
const larga = `<!DOCTYPE html><html lang="es"><head><title>x</title><style>.no-soy-clase{color:red}</style></head><body class="pagina"><header class="cab" id="inicio"><nav class="menu"><ul><li><a href="#menu">Menú</a></li><li><a href="#contacto">Contacto</a></li></ul></nav><button class="hamburguesa" aria-expanded="false" aria-controls="panel">☰</button></header><section id="menu" class="platos"><div class="grid">${Array.from({ length: 60 }, (_, i) => tarjeta(i)).join('\n')}</div></section><section id="contacto" class="contacto-final"><form class="formulario" id="form-contacto"><label for="nombre">Nombre</label><input class="campo" id="nombre" name="nombre" type="text" required><button class="btn btn--ultimo" type="submit">Enviar</button></form></section><script>const a = '<div class="falso">';</script></body></html>`;
ok(larga.length > 20000, 'la página de prueba es más larga que el recorte viejo');
ok(!larga.slice(0, 14000).includes('btn--ultimo'), 'el recorte viejo no llegaba al formulario');
const visibles = larga.replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
for (const max of [14000, 6000, 3000]) {
  const e = esqueleto(larga, max), tiene = new Set([...clasesDe(e), ...[...e.matchAll(/\.([\w-]+)/g)].map(m => m[1])]);
  igual(clasesDe(visibles).filter(c => !tiene.has(c)), [], 'todas las clases (máximo ' + max + ')');
  igual(idsDe(visibles).filter(i => !e.includes(i)), [], 'todos los ids (máximo ' + max + ')');
  ok(e.length < max * 1.25, 'cabe en lo pedido: ' + e.length + ' de ' + max);
}
const e = esqueleto(larga);
ok(!e.includes('falso') && !e.includes('no-soy-clase'), 'no cuenta lo que está dentro de script y style');
ok(/class="hamburguesa"[^>]*aria-controls="panel"/.test(e) && /type="submit"/.test(e), 'conserva lo que sirve para programar (aria, type)');
ok(esqueleto('') === '' && typeof esqueleto('<p>corta</p>') === 'string', 'aguanta páginas vacías o mínimas');

/* Enlaces */
const enl = arreglarEnlaces(`<nav><a href="#reservaciones">Reservar</a><a href="#menu">Menú</a><a href="#">Logo</a></nav><section id="menu"><h2>Nuestro menú</h2><a class="btn" href="#">Ver los platos del menú</a></section><section id="reserva"><h2>Haz tu reserva</h2></section><section id="contacto"><h2>Contacto</h2><a href="https://wa.me/1">WhatsApp</a><a href="#no-existe-nada">Algo</a></section>`);
ok(enl.html.includes('<a href="#reserva">Reservar</a>'), '«#reservaciones» va a la sección «reserva»');
ok(enl.html.includes('<a class="btn" href="#menu">Ver los platos del menú</a>'), 'un botón con «#» va a la sección de su texto');
ok(enl.html.includes('<a href="#">Logo</a>') && enl.html.includes('href="https://wa.me/1"') && enl.html.includes('<a href="#menu">Menú</a>'), 'lo que estaba bien no se toca');
ok(!/href="#no-existe/.test(enl.html) && enl.arreglados === 3, 'no queda ningún enlace a la nada');
ok(arreglarEnlaces('<section id="pedidos"><h2>Pedidos</h2></section><section id="reservas"><h2>Reservas</h2><a class="btn" href="#">Pedir ahora</a></section>').html.includes('href="#pedidos">Pedir ahora'), '«Pedir ahora» va a pedidos, no a reservas');
igual(arreglarEnlaces('<p>sin secciones <a href="#x">x</a></p>').arreglados, 0, 'sin secciones no inventa destinos');

/* Archivos enlazados */
const h = enlazarArchivos('<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Karla"><link rel="stylesheet" href="styles.css">\n<link rel="stylesheet" href="viejo.css"><script src="app.js" defer></script><script src="https://cdn.x.com/a.js"></script></head><body><script>1</script></body></html>', ['styles.css', 'componentes.css', 'app.js']);
igual([...h.matchAll(/(?:href|src)="([\w.]+\.(?:css|js))"/g)].map(m => m[1]), ['styles.css', 'componentes.css', 'app.js'], 'solo los archivos que existen, una vez y en orden');
ok(h.includes('fonts.googleapis.com') && h.includes('cdn.x.com') && h.includes('<script>1</script>'), 'lo de afuera y lo escrito en la página se queda');
console.log('Todo bien: ' + n + ' comprobaciones');
