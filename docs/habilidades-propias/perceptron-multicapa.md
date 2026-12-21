---
name: perceptron-multicapa
description: "Redes neuronales: el perceptrón multicapa (MLP). Explicarlo, construirlo desde cero en JavaScript (propagación hacia adelante, retropropagación, Adam), entrenarlo y mostrarlo. Úsala cuando pidan una red neuronal, perceptrón, MLP, retropropagación, neurona, capas, activación, deep learning o inteligencia artificial desde cero."
---

> Guía propia de Bod. Responde en español y explica con calma: Matías está aprendiendo cómo funciona una IA por dentro.

# Perceptrón multicapa (MLP)

## La idea en 5 líneas
- Una **neurona** multiplica sus entradas por **pesos**, suma un **sesgo** y pasa el resultado por una **activación** (tanh, ReLU, sigmoide).
- Una sola neurona solo traza una línea recta. Por eso no puede aprender XOR ni un círculo.
- Una **capa oculta** combina varias líneas: ya puede dibujar curvas. Más capas = formas más complejas.
- **Entrenar** = adivinar, medir el error (**pérdida**), repartir la culpa a cada peso con la **retropropagación** y moverlos un poco (**descenso de gradiente**, aquí con Adam). Se repite miles de veces.
- Es la base de casi todas las redes modernas: los transformers (los de los chatbots) llevan MLP por dentro. Un MLP solo no es «la red moderna», es el ladrillo.

## Receta para clasificar 2 clases (probada)
- Salida: 1 neurona con **sigmoide** (probabilidad de ser clase 1). Pérdida: **entropía cruzada**. Con esa pareja, el error de la salida es simplemente `p - y`.
- Ocultas: `tanh` o ReLU. Pesos iniciales al azar con escala `sqrt(2/(entradas+salidas))` (ReLU: ×1,4). Nunca todos en cero.
- Lotes de ~10 puntos, optimizador Adam con velocidad 0,01 a 0,03.
- Mide siempre con puntos de **prueba** que la red nunca vio. Si entrenamiento sube y prueba no, está memorizando.

## Resultados reales de esta red (para que sepas qué esperar)
- XOR sin capas ocultas: ~60 % (no puede). Con 2 capas de 6 neuronas: 100 %.
- Círculo y dos lunas, 2 capas de 6: 98–100 % en prueba.
- Dos espirales: necesita 3 capas de 10 y ~600 épocas; llega a ~95 % en prueba.

## Código completo del núcleo (JavaScript puro, sin librerías)
```js
/* ---------- Números al azar con semilla (para que cada prueba se pueda repetir) ---------- */
function azar(semilla) { return function () { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

/* ---------- Funciones de activación: f(z) y su derivada d(a) usando la salida a = f(z) ---------- */
const ACT = {
  tanh: { f: Math.tanh, d: a => 1 - a * a },
  relu: { f: z => z > 0 ? z : 0, d: a => a > 0 ? 1 : 0 },
  sigmoid: { f: z => 1 / (1 + Math.exp(-z)), d: a => a * (1 - a) }
};

/* ---------- El perceptrón multicapa ----------
   tam = [entradas, ...capas ocultas, 1]. La salida es una sigmoide (probabilidad de ser clase 1) y la pérdida es entropía cruzada. */
class Red {
  constructor(tam, activacion, r) {
    this.tam = tam; this.act = ACT[activacion]; this.L = tam.length - 1; this.t = 0;
    this.W = []; this.b = []; this.mW = []; this.vW = []; this.mb = []; this.vb = [];
    const cero = (n, m) => Array.from({ length: n }, () => new Float64Array(m));
    for (let l = 0; l < this.L; l++) {
      const ent = tam[l], sal = tam[l + 1], esc = Math.sqrt(2 / (ent + sal)) * (activacion === 'relu' ? 1.4 : 1);
      this.W.push(Array.from({ length: sal }, () => Float64Array.from({ length: ent }, () => gauss(r) * esc)));
      this.b.push(new Float64Array(sal));
      this.mW.push(cero(sal, ent)); this.vW.push(cero(sal, ent)); this.mb.push(new Float64Array(sal)); this.vb.push(new Float64Array(sal));
    }
  }
  /* Pasada hacia adelante: devuelve las salidas de todas las capas */
  adelante(x) {
    const a = [Float64Array.from(x)];
    for (let l = 0; l < this.L; l++) {
      const ent = a[l], sal = new Float64Array(this.tam[l + 1]), ultima = l === this.L - 1;
      for (let j = 0; j < sal.length; j++) {
        let z = this.b[l][j]; const w = this.W[l][j];
        for (let i = 0; i < ent.length; i++) z += w[i] * ent[i];
        sal[j] = ultima ? 1 / (1 + Math.exp(-z)) : this.act.f(z);
      }
      a.push(sal);
    }
    return a;
  }
  predecir(x) { return this.adelante(x)[this.L][0]; }
  /* Un paso de entrenamiento con un lote: retropropagación + Adam. Devuelve la pérdida media del lote. */
  entrenarLote(X, Y, lr) {
    const L = this.L, n = X.length, gW = this.W.map(c => c.map(f => new Float64Array(f.length))), gb = this.b.map(v => new Float64Array(v.length));
    let perdida = 0;
    for (let k = 0; k < n; k++) {
      const a = this.adelante(X[k]), p = a[L][0], y = Y[k];
      perdida += -(y * Math.log(p + 1e-12) + (1 - y) * Math.log(1 - p + 1e-12));
      let delta = Float64Array.of(p - y); /* con sigmoide + entropía cruzada, el error de la salida es p − y */
      for (let l = L - 1; l >= 0; l--) {
        const ent = a[l];
        for (let j = 0; j < delta.length; j++) { gb[l][j] += delta[j]; const g = gW[l][j], d = delta[j]; for (let i = 0; i < ent.length; i++) g[i] += d * ent[i]; }
        if (l > 0) {
          const nuevo = new Float64Array(this.tam[l]);
          for (let i = 0; i < nuevo.length; i++) { let s = 0; for (let j = 0; j < delta.length; j++) s += this.W[l][j][i] * delta[j]; nuevo[i] = s * this.act.d(a[l][i]); }
          delta = nuevo;
        }
      }
    }
    const b1 = 0.9, b2 = 0.999; this.t++;
    const c1 = 1 - Math.pow(b1, this.t), c2 = 1 - Math.pow(b2, this.t);
    const mover = (p, g, m, v, i) => { const gi = g[i] / n; m[i] = b1 * m[i] + (1 - b1) * gi; v[i] = b2 * v[i] + (1 - b2) * gi * gi; p[i] -= lr * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-8); };
    for (let l = 0; l < L; l++) for (let j = 0; j < this.W[l].length; j++) {
      for (let i = 0; i < this.W[l][j].length; i++) mover(this.W[l][j], gW[l][j], this.mW[l][j], this.vW[l][j], i);
      mover(this.b[l], gb[l], this.mb[l], this.vb[l], j);
    }
    return perdida / n;
  }
}

/* ---------- Datos de juguete: dos clases en el plano, entre -1 y 1 ---------- */
function crearDatos(tipo, n, ruido, r) {
  const X = [], Y = [], u = () => r() * 2 - 1, ru = () => (r() * 2 - 1) * ruido;
  for (let k = 0; k < n; k++) {
    let x, y, c;
    if (tipo === 'xor') { do { x = u(); y = u(); } while (Math.abs(x) < 0.08 || Math.abs(y) < 0.08); c = (x > 0) !== (y > 0) ? 1 : 0; x += ru(); y += ru(); }
    else if (tipo === 'circulo') { c = k % 2; const ang = r() * 2 * Math.PI, rad = c ? r() * 0.42 : 0.68 + r() * 0.3; x = rad * Math.cos(ang) + ru(); y = rad * Math.sin(ang) + ru(); }
    else if (tipo === 'lunas') { c = k % 2; const ang = r() * Math.PI; x = (c ? 0.5 - 0.75 * Math.cos(ang) + 0.1 : 0.75 * Math.cos(ang) - 0.25) + ru(); y = (c ? 0.15 - 0.75 * Math.sin(ang) + 0.1 : 0.75 * Math.sin(ang) - 0.3) + ru(); }
    else { c = k % 2; const t = (0.1 + r() * 0.9) * 3.2 * Math.PI, rad = t / (3.2 * Math.PI) * 0.95; x = rad * Math.cos(t + c * Math.PI) + ru(); y = rad * Math.sin(t + c * Math.PI) + ru(); }
    X.push([Math.max(-1.1, Math.min(1.1, x)), Math.max(-1.1, Math.min(1.1, y))]); Y.push(c);
  }
  return { X, Y };
}
function precision(red, X, Y) { let ok = 0; for (let k = 0; k < X.length; k++) if ((red.predecir(X[k]) >= 0.5 ? 1 : 0) === Y[k]) ok++; return ok / X.length; }
```

Uso: `const r = azar(7); const d = crearDatos('circulo', 200, 0.08, r); const red = new Red([2, 6, 6, 1], 'tanh', r);` y por cada época recorre los datos de 10 en 10 con `red.entrenarLote(X, Y, 0.02)`.

## Errores típicos
- Pérdida que no baja: velocidad de aprendizaje muy alta (prueba 0,003) o pesos iniciales en cero.
- Pérdida `NaN`: sumar `1e-12` dentro de `Math.log`, y no usar sigmoide en capas profundas sin necesidad.
- ReLU con neuronas «muertas» (siempre 0): baja la velocidad o usa tanh.
- Precisión de entrenamiento 100 % y de prueba baja: sobreajuste; menos neuronas, más datos o más ruido.

## Cuando te pidan «hazlo en una página»
Haz **un solo index.html** con: mapa de colores de lo que la red cree, puntos de entrenamiento y prueba, curva de pérdida, diagrama de la red (líneas naranjas = pesos positivos, azules = negativos), botones Entrenar / 1 época / Reiniciar y controles de capas, neuronas, activación y velocidad. Ya existe una versión hecha: escribe **/perceptron** en el chat para verla y úsala de ejemplo.
