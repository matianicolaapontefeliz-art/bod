---
name: perceptron-multicapa
description: "Redes neuronales: el perceptrón multicapa (MLP). Explicarlo y construirlo desde cero en JavaScript: neuronas con activación no lineal (ReLU, Leaky ReLU, ELU, GELU, SiLU, tanh, sigmoide), error real − pred, descenso de gradiente (SGD, momentum, Adam), retropropagación y responsabilidad por capa, inicialización He/Xavier (romper la simetría) y regularización (dropout, L2) contra el sobreajuste. Úsala cuando pidan red neuronal, perceptrón, MLP, retropropagación, backpropagation, ReLU, dropout, sobreajuste, inicialización de pesos, neurona o deep learning."
---

> Guía propia de Bod. Responde en español y explica con calma: Matías aprende cómo funciona una IA por dentro. Todo lo de aquí está probado en código (gradientes verificados contra el cálculo numérico).

# Perceptrón multicapa (MLP) desde cero

Es el ladrillo base de las redes modernas (los transformers llevan MLP por dentro). Una página lista para ver y cambiar: escribe **/perceptron** en el chat.

## Las piezas
1. **Neurona + activación NO lineal.** `z = Σ(peso·entrada) + sesgo`, luego `a = f(z)`. Sin la no linealidad, apilar capas colapsa en una recta.
   - **ReLU** (unidad lineal rectificada) `max(0,z)`: barata, la más usada. Variantes modernas: **Leaky ReLU** (`0.01·z` si z<0), **ELU**, **GELU** (la de los transformers) y **SiLU/Swish** (`z·sigmoide(z)`). tanh y sigmoide son las clásicas.
   - ReLU puede «morir»: si una neurona da siempre 0, su gradiente es 0 y no vuelve a aprender.
2. **Error = real − pred.** `pred` es la salida (sigmoide, entre 0 y 1). Dos formas de medirlo: cuadrático `½(real − pred)²` o entropía cruzada (castiga más lo muy seguro y equivocado).
3. **Retropropagación** = repartir la responsabilidad del error de atrás hacia adelante.
4. **Descenso de gradiente:** `peso ← peso − velocidad·gradiente`. Variantes: SGD puro, **momentum** (`v = 0,9·v + g`) y **Adam**.
5. **Inicialización** inteligente para romper la simetría.
6. **Regularización** (dropout, L2) contra el sobreajuste.

## Retropropagación: responsabilidad capa por capa
```js
// salida: cuánto se equivocó la neurona final (p = predicción, y = real)
let delta = perdida === 'cruzada' ? p - y : (p - y) * p * (1 - p);   // p − y = −(real − pred)
for (let l = L - 1; l >= 0; l--) {
  // responsabilidad de CADA PESO = responsabilidad de la neurona × lo que le entró
  gb[l][j] += delta[j];  gW[l][j][i] += delta[j] * a[l][i];
  if (l > 0) { // pasar la responsabilidad a la capa anterior: por el peso que las une y la pendiente de su activación
    nuevo[i] = (Σ_j W[l][j][i] * delta[j]) * (mascara ? mascara[i] : 1) * act.d(z[l-1][i]);
    delta = nuevo;
  }
}
```
Guarda `z` (antes de activar) en la pasada hacia adelante: GELU y SiLU necesitan `z` para su derivada. Si las primeras capas reciben un gradiente diminuto, se llama **gradiente que se desvanece** (típico: sigmoide + muchas capas).

## Descenso de gradiente (actualizar cada peso)
```js
const g = gradiente / nDelLote + (esPeso ? l2 * peso : 0);
if (opt === 'sgd') w -= lr * g;
else if (opt === 'momentum') { v = 0.9 * v + g; w -= lr * v; }
else { m = 0.9*m + 0.1*g; v2 = 0.999*v2 + 0.001*g*g; w -= lr * (m/(1-0.9**t)) / (Math.sqrt(v2/(1-0.999**t)) + 1e-8); }
```
Velocidades que funcionan: SGD ≈ 0,1–0,3 · momentum ≈ 0,03–0,05 · Adam ≈ 0,01. Lotes de ~10 datos.

## Inicialización: el cerebro debe arrancar «activo» y distinto
- **Todo en ceros = la red no aprende** (medido: 50 % de acierto, 0 neuronas vivas). Todas las neuronas de una capa calculan lo mismo y reciben el mismo gradiente: son clones para siempre (**simetría**).
- Se rompe con números al azar y la **escala correcta**:
  - familia ReLU → **He**: `desviación = √(2/entradas)`
  - tanh y sigmoide → **Xavier**: `desviación = √(2/(entradas+salidas))`
  - gaussiana: `√(-2·ln(u))·cos(2π·v)` con u, v al azar.
- Con ReLU pon el sesgo inicial en `0.01` (que arranque «despierta»). Comprueba la salud: neuronas **vivas** (su salida cambia según el dato) y **diversidad** (desviación de los pesos entre neuronas; 0 = clones).

## Sobreajuste: regularización
Síntoma: el entrenamiento llega a ~100 % y la prueba se queda atrás, con pérdida de prueba alta. Siempre mide con puntos de **prueba** que la red nunca vio.
- **Dropout (invertido):** al entrenar, apaga cada neurona oculta con probabilidad `p` y escala las demás por `1/(1−p)`; **al predecir se apaga**. En la retropropagación, multiplica por la misma máscara.
  ```js
  mascara[j] = Math.random() < 1 - p ? 1 / (1 - p) : 0;  salida[j] *= mascara[j];
  ```
- **L2:** suma `λ·peso` al gradiente de cada peso (no de los sesgos). λ ≈ 0,003–0,01.
- Medido (lunas, solo 30 puntos, ruido alto, 4 capas de 16, 8 semillas): sin regularizar → prueba 87 %, pérdida de prueba **1,44**; L2 0,01 → 88 %, pérdida **0,33**; dropout 0,1 + L2 0,01 → 89 %, pérdida **0,31**; dropout 0,5 solo → 86 %, pérdida 1,62 (no ayudó). Lo honesto: la **precisión** mejora poco, la **pérdida de prueba** mejora mucho (la red deja de estar segura de lo equivocado). L2 hizo la mayor parte.

## Otros resultados medidos (para saber qué esperar)
- XOR sin capas ocultas: ~60 % (una neurona solo traza una recta). Con 2 capas de 6: 100 %.
- Círculo, lunas: 98–100 %. Dos espirales: 3 capas de 10, ~600 épocas, ~95 % en prueba.
- Las 7 activaciones resuelven el círculo (100 %). Inicialización pequeña o grande no rompió una red de 2 capas con Adam; **ceros sí**.

## Errores típicos
- Pérdida `NaN`: suma `1e-12` dentro de `Math.log`; baja la velocidad de aprendizaje.
- La pérdida no baja: velocidad muy alta (prueba ÷3) o pesos en cero.
- Muchas neuronas muertas con ReLU: baja la velocidad, usa Leaky ReLU o ELU.
- Para verificar tu retropropagación: compara cada gradiente con `(L(w+h) − L(w−h)) / 2h` (h = 1e-5); la diferencia relativa debe ser < 1e-4.

## Si piden «hazlo en una página»
Un solo `index.html`: mapa de colores de lo que cree la red, puntos de entrenamiento y de prueba, curvas de pérdida de entrenamiento y de prueba, dibujo de la red (naranja = peso positivo, azul = negativo), panel de responsabilidad por capa, y controles de activación, capas, neuronas, inicialización, error, algoritmo, velocidad, dropout y L2. Usa de ejemplo la que ya existe: **/perceptron**.
