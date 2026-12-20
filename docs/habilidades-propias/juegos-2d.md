> Guía propia de Bod, escrita para él. Úsala cada vez que hagas un juego. Responde en español.

# Juegos 2D en el navegador (canvas + JavaScript, sin librerías)

Un juego bien hecho se siente bien: responde al instante, se entiende sin instrucciones largas y da ganas de jugar otra vez. Hazlo en **un solo archivo index.html** que funcione con doble clic, en computadora y en celular.

## 1. El esqueleto

```html
<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nombre del juego</title>
<style>
  html, body { margin: 0; height: 100%; background: #0c0c0c; overflow: hidden; touch-action: none; }
  canvas { display: block; width: 100vw; height: 100dvh; }
</style></head>
<body><canvas id="juego" aria-label="Juego: nombre"></canvas>
<script>
const lienzo = document.getElementById('juego'), ctx = lienzo.getContext('2d');
const ANCHO = 800, ALTO = 450;            // el mundo mide siempre lo mismo
function ajustar() {                      // nítido en pantallas retina y con cualquier tamaño
  const dpr = window.devicePixelRatio || 1, esc = Math.min(innerWidth / ANCHO, innerHeight / ALTO);
  lienzo.width = innerWidth * dpr; lienzo.height = innerHeight * dpr;
  ctx.setTransform(esc * dpr, 0, 0, esc * dpr, (innerWidth - ANCHO * esc) / 2 * dpr, (innerHeight - ALTO * esc) / 2 * dpr);
}
addEventListener('resize', ajustar); ajustar();
</script></body></html>
```

## 2. El bucle (el corazón del juego)

Siempre `requestAnimationFrame` y el **tiempo entre cuadros** (`dt`), así el juego va igual de rápido en un celular de 60 Hz y en una pantalla de 144 Hz.

```js
let antes = performance.now();
function bucle(ahora) {
  const dt = Math.min((ahora - antes) / 1000, 0.05);  // segundos; tope para que no "salte" al volver de otra pestaña
  antes = ahora;
  if (estado === 'jugando') actualizar(dt);
  dibujar();
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);
```

Las velocidades van en **píxeles por segundo**: `jugador.x += jugador.vx * dt`.

## 3. Estados: inicio, jugando, pausa, fin

```js
let estado = 'inicio';   // 'inicio' | 'jugando' | 'pausa' | 'fin'
```
- **inicio:** título grande, cómo se juega en una línea y «Toca o presiona Espacio para empezar».
- **pausa:** con P o Esc, y sola cuando la pestaña se esconde (`document.addEventListener('visibilitychange', …)`).
- **fin:** puntaje, récord y «Toca para jugar otra vez». Reiniciar debe ser instantáneo.

## 4. Controles: teclado Y táctil

```js
const teclas = new Set();
addEventListener('keydown', e => { teclas.add(e.code); if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup', e => teclas.delete(e.code));
// en actualizar(): if (teclas.has('ArrowLeft') || teclas.has('KeyA')) jugador.vx = -300;
```
Táctil con **eventos de puntero** (sirven para mouse y dedo a la vez):
```js
lienzo.addEventListener('pointerdown', e => { /* tocar = saltar, disparar o empezar */ });
lienzo.addEventListener('pointermove', e => { /* arrastrar para mover */ });
```
Convierte la posición del dedo a coordenadas del mundo (resta el margen y divide por la escala). En el celular dibuja botones grandes (mínimo 48 px) si hacen falta.

## 5. Colisiones

```js
const choca = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;   // rectángulos
const chocaC = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < (a.r + b.r) ** 2;                     // círculos
```
Haz la caja de choque un poco **más chica** que el dibujo: el jugador siente que el juego es justo.

## 6. Física de plataformas

```js
const GRAVEDAD = 1800, SALTO = -650;
jugador.vy += GRAVEDAD * dt; jugador.y += jugador.vy * dt;
if (jugador.y + jugador.h >= suelo) { jugador.y = suelo - jugador.h; jugador.vy = 0; jugador.enSuelo = true; }
if (saltar && jugador.enSuelo) { jugador.vy = SALTO; jugador.enSuelo = false; }
```
Trucos que hacen que se sienta bien: un poquito de tiempo para saltar después de dejar la orilla (*coyote time*, unos 0,1 s) y guardar el salto si lo presionas justo antes de caer.

## 7. Dibujar sin imágenes externas

Dibuja todo con formas de canvas (`fillRect`, `arc`, `ellipse`, `Path2D`, degradados) o emojis (`ctx.fillText('🍋', x, y)`). Así funciona sin internet. Usa una paleta de 4 o 5 colores en variables. Para animar, cambia algo con el tiempo: `Math.sin(t * 8) * 3` hace que algo «respire» o flote.

**Partículas** (dan vida a choques y premios):
```js
const parts = [];
function explotar(x, y, color) { for (let i = 0; i < 14; i++) parts.push({ x, y, vx: (Math.random() - .5) * 400, vy: (Math.random() - .5) * 400, vida: .6, color }); }
// actualizar: p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt;  dibujar con ctx.globalAlpha = p.vida / .6
```

## 8. Sonido sin archivos (Web Audio)

```js
let audio;
function sonar(frec = 440, dur = .1, tipo = 'square') {
  audio ??= new AudioContext();               // se crea al primer toque (los navegadores lo exigen)
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo; o.frequency.value = frec; g.gain.setValueAtTime(.15, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + dur);
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
}
```
Pon un botón para silenciar.

## 9. Puntaje, niveles y récord

- El puntaje se ve siempre arriba, grande y legible.
- La dificultad **sube poco a poco** (más velocidad o más enemigos cada X puntos), nunca de golpe.
- Récord: `localStorage.setItem('record-nombre-del-juego', puntos)`, y muéstralo en inicio y en fin.

## 10. Antes de entregarlo, revisa

- ¿Se entiende cómo jugar en 3 segundos?
- ¿Funciona con teclado **y** con el dedo?
- ¿Va igual de rápido en cualquier pantalla (usa `dt`)?
- ¿Hay inicio, pausa, fin y reinicio rápido?
- ¿Se pierde de forma justa (cajas de choque un poco más chicas)?
- ¿Cero errores en la consola?
- Es un juego **original**: inventa tu idea, tus personajes y tu nombre; no copies juegos que existen.
