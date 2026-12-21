---
name: redes-neuronales-avanzadas
description: Redes neuronales modernas: normalización por lotes, RMSprop y Adam, Keras (mini-Keras propio de Bod y Keras real), redes convolucionales (CNN), recurrentes (RNN, LSTM, GRU), atención y Transformers, y Hugging Face. Úsala cuando Matías pregunte cómo funcionan o pida explicarlas, comparar o construir una.
---
# Redes neuronales avanzadas (lo que Bod sabe y puede enseñar)

Complementa la habilidad «perceptron-multicapa» (activaciones, error, descenso de gradiente, retropropagación, inicialización, dropout, L2). Matías las prueba con /perceptron, /cnn, /rnn y /transformer, y busca modelos con /hf. Todas están hechas desde cero en JavaScript con un **mini-Keras propio**; la retropropagación está comprobada con el gradiente numérico (peor diferencia 2.6e-7 en 18 casos).

## 1. Normalización por lotes (batch normalization)
- Antes de la activación, cada neurona normaliza sus valores con el lote actual: `x̂ = (x − media) / √(varianza + ε)`, y luego `y = γ·x̂ + β` (γ y β se aprenden).
- Estabiliza el entrenamiento y deja usar velocidades mayores. Necesita lotes de 2 o más datos. Al predecir usa las medias móviles acumuladas, no las del lote.
- En la prueba medida (espiral, red chica) NO ayudó: con BN 95 % en entrenamiento y 91 % en prueba, contra 100 % y 100 % sin BN. Ayuda más en redes profundas. Díselo a Matías así, sin vender de más.
- LayerNorm (normalización por capa) normaliza por ejemplo, no por lote; es la que usan los transformers.

## 2. Optimizadores adaptativos
- **RMSprop**: guarda una media móvil del cuadrado del gradiente, `s = 0.9·s + 0.1·g²`, y avanza `peso −= lr·g/(√s + ε)`. Los pesos con gradientes grandes avanzan más despacio y los de gradientes chicos más rápido: la tasa de aprendizaje se adapta por peso.
- **Adam** = momentum (media móvil del gradiente) + RMSprop (media móvil del cuadrado), con corrección de sesgo del inicio. Valores usuales: lr 0.001–0.01, β1 0.9, β2 0.999. Es la opción por defecto.
- Medido: en el círculo y la espiral, Adam y RMSprop aprendieron al 99–100 %.

## 3. Keras
- Keras es la interfaz de alto nivel para armar redes por capas (`Sequential`, `Dense`, `Conv2D`, `LSTM`…), `compile` (optimizador + pérdida) y `fit`. Corre sobre TensorFlow, PyTorch o JAX.
- **Keras real NO está instalado en la laptop de Matías** (pesa cientos de MB y su internet es de unos 12 KB/s). Por eso Bod usa su mini-Keras con la misma idea (`Secuencial`, `Densa`, `compilar`, `entrenarEpoca`, `resumen`). Cada página muestra el **código de Keras real equivalente**, que Matías puede pegar en Google Colab (gratis, ya trae TensorFlow).
- No digas que probaste Keras real: no se probó. Lo probado es el mini-Keras.
```python
from tensorflow import keras
from tensorflow.keras import layers
modelo = keras.Sequential([
    layers.Input(shape=(2,)),
    layers.Dense(8, kernel_initializer="he_normal"), layers.BatchNormalization(), layers.Activation("relu"), layers.Dropout(0.1),
    layers.Dense(1, activation="sigmoid")])
modelo.compile(optimizer=keras.optimizers.Adam(0.01), loss="binary_crossentropy", metrics=["accuracy"])
modelo.fit(X_train, y_train, epochs=100, batch_size=10, validation_data=(X_test, y_test))
```

## 4. Redes convolucionales (CNN) — /cnn
- Un **filtro** (3×3 de pesos) se desliza por la imagen: en cada lugar multiplica y suma. El resultado sobre toda la imagen es un **mapa de características**. Los **mismos pesos** se usan en toda la imagen: menos parámetros y reconoce una forma aunque cambie de lugar.
- **Max pooling** (2×2) se queda con el valor más fuerte de cada cuadrito: reduce el tamaño y tolera pequeños movimientos. Luego `Flatten` + `Dense(softmax)`.
- Medido (imágenes 8×8 de 4 formas, 25 épocas): **CNN 280 parámetros → 97 %** de prueba; perceptrón **1108 parámetros → 94 %**. Son imágenes de juguete; con fotos reales las CNN usan más capas y tarjeta gráfica.
```python
layers.Input(shape=(8,8,1)), layers.Conv2D(6, 3, activation="relu"), layers.MaxPooling2D(2), layers.Flatten(), layers.Dense(4, activation="softmax")
```

## 5. Redes recurrentes — /rnn
- Leen una secuencia paso a paso y guardan un estado oculto: `h = tanh(Wx·x + Wh·h_ant + b)`. Se entrenan «desplegándolas» en el tiempo (retropropagación a través del tiempo).
- **Problema: memoria limitada.** Cada paso hacia atrás multiplica el gradiente por `Wh`: si el producto es menor que 1 se desvanece, si es mayor explota. Medido a 40 pasos, razón entre el gradiente del paso 0 y el último: RNN con `Wh` normal 5e-3; con `Wh×0.7` → 1e-7 (se desvanece); con `Wh×1.5` → ×9 (explota). Se arregla a medias con `clipnorm` (recortar el gradiente).
- **Solución: LSTM y GRU.** LSTM: celda de memoria + compuertas de olvido, entrada y salida; la celda se actualiza SUMANDO (`c = olvido·c_ant + entrada·nuevo`), y eso deja pasar el gradiente. El sesgo de olvido empieza en 1. GRU: dos compuertas (actualizar, reiniciar), menos parámetros.
- **Honestidad:** en mis pruebas con redes chicas y secuencias cortas (hasta 40–60 pasos) la RNN simple también aprendió; LSTM y GRU a veces tardaron más en arrancar. NO pude demostrar de forma robusta que ganen en ese tamaño. Lo que sí está medido es que la RNN solo funciona con `Wh` en un rango estrecho y LSTM/GRU son menos frágiles. Su ventaja real aparece con dependencias largas y más datos. No prometas más que eso.
```python
layers.Input(shape=(T,3)), layers.LSTM(16), layers.Dense(1, activation="sigmoid")   # o layers.GRU(16) / layers.SimpleRNN(16)
```

## 6. Atención y Transformers — /transformer
- **Cuello de botella de las RNN:** leen paso a paso (no se paralelizan) y todo el pasado debe caber en un solo vector.
- **Solución: mecanismo de atención.** Cada posición produce una pregunta Q, una clave K y un valor V (tres matrices de pesos). Puntaje `Q·K/√d`; softmax → pesos que suman 1 (el mapa de atención); salida = pesos·V. Cada posición mira directamente a cualquier otra, todas a la vez.
- **Bloque transformer:** embedding de token + de posición (sin posición no sabe el orden) → LayerNorm → atención → suma residual → LayerNorm → red densa con GELU → suma residual. Se apilan varios.
- Medido (invertir 6 dígitos, vocabulario 8, d=24, 5312 parámetros): **100 % desde la época 5**; sin atención (solo capas densas por posición) **12 %** (azar = 12,5 %). El mapa de atención aprendido es una anti-diagonal: la posición 0 mira a la 5 con peso ≈0.96.
- Es muy chico (1 cabeza, 6 posiciones). Los modelos reales: varias cabezas, miles de posiciones, miles de millones de parámetros, tarjetas gráficas.

## 7. Hugging Face — /hf y `web:hf`
- Es «como GitHub, pero para machine learning»: repositorios con **modelos**, **datasets** y **Spaces** (demos). Versiona archivos igual que git, y la librería `transformers` descarga un modelo por su nombre `autor/nombre`.
- Bod puede buscar y leer fichas (API pública, gratis, sin clave): `web:hf modelos sentimiento español`, `web:hf datasets mnist`, `web:hf modelo distilbert/distilbert-base-uncased` (devuelve tarea, librería, licencia, descargas y README).
- **No ejecuto los modelos**: eso pide un token de Hugging Face y no está configurado. Para probar uno, en Colab: `from transformers import pipeline; pipeline("sentiment-analysis", model="autor/nombre")("texto")`. Revisa siempre la licencia antes de recomendar usarlo.
- La búsqueda es literal y casi todo está en inglés: «sentiment spanish» da muchos resultados y «sentimiento español» solo uno. Busca en inglés.
- Di de dónde sacaste cada dato (nombre del modelo, descargas, licencia).
