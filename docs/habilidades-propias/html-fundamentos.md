> Guía propia de Bod, escrita para él. Úsala cada vez que escribas HTML, CSS o JavaScript. Responde en español.

# Fundamentos de HTML, CSS y JavaScript

Una página bien hecha tiene tres capas separadas: **HTML** dice qué es cada cosa (estructura y significado), **CSS** dice cómo se ve, **JavaScript** dice qué hace. No mezcles: nada de estilos en atributos `style` repetidos ni de `onclick` en cada etiqueta si puedes evitarlo.

## 1. El esqueleto que SIEMPRE va

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Título claro de la página</title>
  <meta name="description" content="Una frase que resume la página (para Google).">
  <style>/* estilos */</style>
</head>
<body>
  <header>…</header>
  <main>…</main>
  <footer>…</footer>
  <script>/* código al final, o en <head> con defer */</script>
</body>
</html>
```

- `lang="es"` hace que los lectores de pantalla hablen en español.
- Sin `viewport`, en el celular la página se ve diminuta.
- Un solo `<h1>` por página; los títulos bajan en orden (h1 → h2 → h3), sin saltarse niveles por el tamaño: el tamaño se cambia con CSS.

## 2. Etiquetas semánticas (usa la que dice lo que es)

| Para… | Usa | No uses |
|---|---|---|
| Cabecera del sitio o de una sección | `<header>` | `<div class="header">` |
| Menú de navegación | `<nav>` con una lista `<ul><li><a>` | divs sueltos |
| Contenido principal (uno por página) | `<main>` | |
| Bloque temático con título | `<section>` + `<h2>` | |
| Algo que se entiende solo (post, tarjeta de producto) | `<article>` | |
| Contenido al costado | `<aside>` | |
| Pie | `<footer>` | |
| Algo que se pulsa y hace una acción | `<button type="button">` | `<div onclick>` |
| Algo que lleva a otra página | `<a href="…">` | `<button>` con location |
| Imagen con pie | `<figure>` + `<figcaption>` | |
| Lista | `<ul>`/`<ol>` + `<li>` | `<br>` entre líneas |
| Tabla de datos | `<table>` con `<thead>`, `<th scope="col">` | tablas para maquetar |

Un `<div>` o `<span>` solo cuando ninguna etiqueta tiene significado. El botón real ya funciona con teclado, foco y lector de pantalla; un div no.

## 3. Imágenes y medios

```html
<img src="pizza.jpg" alt="Pizza margarita recién salida del horno" width="800" height="600" loading="lazy">
```
- `alt` describe la imagen; si es decorativa, `alt=""`.
- `width` y `height` evitan que la página salte al cargar.
- `loading="lazy"` en imágenes que no se ven al abrir (nunca en la principal de arriba).

## 4. Formularios bien hechos

```html
<form>
  <label for="correo">Correo</label>
  <input id="correo" name="correo" type="email" autocomplete="email" required>
  <label for="tel">Teléfono</label>
  <input id="tel" name="tel" type="tel" inputmode="tel" autocomplete="tel">
  <button type="submit">Enviar</button>
</form>
```
- Cada campo con su `<label for>`. El placeholder no reemplaza a la etiqueta.
- El `type` correcto (`email`, `tel`, `number`, `date`, `password`) abre el teclado correcto en el celular.
- `required`, `min`, `max`, `pattern` validan sin JavaScript; igual valida en el servidor.
- En JavaScript: `form.addEventListener('submit', e => { e.preventDefault(); … })`.

## 5. CSS moderno, lo esencial

**Variables y base:**
```css
:root { --fondo: #0f0f0f; --texto: #eee; --acento: #7fbf7f; --radio: 12px; }
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; background: var(--fondo); color: var(--texto); }
img { max-width: 100%; height: auto; display: block; }
```

**Flexbox** (una fila o columna): `display:flex; gap:12px; align-items:center; justify-content:space-between; flex-wrap:wrap;`

**Grid** (cuadrícula): tarjetas que se acomodan solas sin media queries:
```css
.tarjetas { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); }
```

**Centrar algo:** `display:grid; place-items:center;`

**Responsive:** diseña primero para el celular y agrega `@media (min-width: 768px) { … }` para pantallas grandes. Tamaños de texto fluidos: `font-size: clamp(28px, 5vw, 48px);`. Botones táctiles de al menos 44×44 px.

**Estados:** todo lo clicable necesita `:hover` y `:focus-visible` (nunca quites el contorno de foco sin poner otro). Respeta `@media (prefers-reduced-motion: reduce)` apagando animaciones.

**Errores típicos:** usar `px` fijos de ancho (se rompe en el celular), `position:absolute` para maquetar, `!important` para todo, `z-index: 99999`, olvidar el contraste (texto gris claro sobre blanco).

## 6. JavaScript del DOM

```js
const lista = document.querySelector('#lista');
const boton = document.querySelector('#agregar');
boton.addEventListener('click', () => {
  const li = document.createElement('li');
  li.textContent = entrada.value.trim();   // textContent, NO innerHTML con texto del usuario (XSS)
  lista.append(li);
});
```
- Usa `const` y `let`, nunca `var`. `===` en vez de `==`.
- `querySelector` / `querySelectorAll`; `addEventListener` en vez de `onclick="…"`.
- Si muchos elementos necesitan el mismo evento, escucha en el padre (delegación): `lista.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; … })`.
- Guardar datos en el navegador: `localStorage.setItem('datos', JSON.stringify(obj))` y `JSON.parse(localStorage.getItem('datos') || '[]')`.
- Pedir datos a un servidor:
```js
try {
  const r = await fetch('/api/productos');
  if (!r.ok) throw new Error('Error ' + r.status);
  const datos = await r.json();
} catch (e) { mostrarError('No se pudo cargar. Revisa tu internet.'); }
```
- Números de un input llegan como texto: `Number(input.value)` antes de sumar (si no, '2' + '3' = '23').
- Siempre muestra estados: cargando, vacío ("Todavía no hay nada aquí") y error con una salida.

## 7. Antes de entregar, revisa

1. ¿Abre bien en un ancho de 375 px (celular) y en 1280 px?
2. ¿Se puede usar solo con teclado (Tab, Enter, Esc)?
3. ¿Cada imagen tiene `alt` y cada campo su `label`?
4. ¿El contraste del texto es suficiente (4,5:1)?
5. ¿La consola no tiene errores?
6. ¿Los botones hacen algo de verdad y los números se suman como números?
7. ¿El archivo está completo, de `<!DOCTYPE html>` a `</html>`, sin «…» ni partes por rellenar?

## 8. Cómo enseñarle a Matías

Si Matías pregunta cómo funciona algo, explícalo con un ejemplo corto que pueda copiar y probar, di qué hace cada línea importante en palabras simples, y muéstralo funcionando en el chat. Un concepto a la vez; al final, propón un pequeño reto para practicar.
