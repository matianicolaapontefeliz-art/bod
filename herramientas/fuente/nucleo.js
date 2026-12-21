/*NUCLEO-INICIO*/
/* ============================================================
   Mini-Keras en JavaScript puro (sin librerías).
   Se usa igual que Keras:  const m = new Secuencial([ Densa(16,'relu'), NormLotes(), Dropout(0.2), Densa(1,'sigmoid') ], [2], azar(1));
                            m.compilar({ perdida:'binary_crossentropy', optimizador:'adam' });  m.entrenarEpoca(X, Y, 10, 0.01);
   Cada capa sabe ir hacia adelante (adelante) y repartir la responsabilidad del error hacia atrás (atras = retropropagación).
   Un «lote» es una lista de muestras; cada muestra es un Float64Array aplanado.
   ============================================================ */
function azar(semilla) { return function () { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
const prod = a => a.reduce((x, y) => x * y, 1);
const sig = z => 1 / (1 + Math.exp(-z));

/* ---------- Activaciones NO lineales: f(z) y su derivada d(z) ---------- */
const GK = 0.7978845608028654, GC = 0.044715;
const ACT = {
  relu:    { f: z => z > 0 ? z : 0,                d: z => z > 0 ? 1 : 0 },            /* unidad lineal rectificada */
  leaky:   { f: z => z > 0 ? z : 0.01 * z,         d: z => z > 0 ? 1 : 0.01 },
  elu:     { f: z => z > 0 ? z : Math.exp(z) - 1,  d: z => z > 0 ? 1 : Math.exp(z) },
  gelu:    { f: z => 0.5 * z * (1 + Math.tanh(GK * (z + GC * z * z * z))),
             d: z => { const u = GK * (z + GC * z * z * z), t = Math.tanh(u); return 0.5 * (1 + t) + 0.5 * z * (1 - t * t) * GK * (1 + 3 * GC * z * z); } },
  silu:    { f: z => z * sig(z),                   d: z => { const s = sig(z); return s * (1 + z * (1 - s)); } },
  tanh:    { f: Math.tanh,                         d: z => { const t = Math.tanh(z); return 1 - t * t; } },
  sigmoid: { f: sig,                               d: z => { const s = sig(z); return s * (1 - s); } },
  lineal:  { f: z => z,                            d: () => 1 }
};
const FAMILIA_RELU = new Set(['relu', 'leaky', 'elu', 'gelu', 'silu']);

/* Un parámetro: w = valores, g = gradiente (responsabilidad), m y v = memoria del optimizador */
function param(n, decae) { return { w: new Float64Array(n), g: new Float64Array(n), m: new Float64Array(n), v: new Float64Array(n), decae: !!decae }; }
function llenar(p, esc, r) { for (let i = 0; i < p.w.length; i++) p.w[i] = esc ? gauss(r) * esc : 0; }
const ceros = n => new Float64Array(n);

class Capa {
  constructor() { this.params = []; this.nombre = this.constructor.name; }
  construir(forma) { this.formaEnt = forma; this.formaSal = forma; return forma; }
  adelante(X) { return X; }
  atras(dY) { return dY; }
  todos() { return this.params; }
  capasInternas() { return [this]; }
}

/* ---------- Densa (totalmente conectada). Si la entrada es [T, d] se aplica a cada paso de tiempo. ----------
   Inicialización inteligente: He = √(2/entradas) para la familia ReLU; Xavier = √(2/(entradas+salidas)) para tanh/sigmoide/lineal. */
class CapaDensa extends Capa {
  constructor(n, pista) { super(); this.n = n; this.pista = pista || 'lineal'; this.etiqueta = 'Densa'; }
  construir(forma, r, o = {}) {
    /* forma [T, d]: se aplica a cada paso de tiempo; cualquier otra forma se aplana */
    this.formaEnt = forma; const porPaso = forma.length === 2; this.T = porPaso ? forma[0] : 1; this.ent = porPaso ? forma[1] : prod(forma);
    this.formaSal = porPaso ? [this.T, this.n] : [this.n];
    const relu = FAMILIA_RELU.has(this.pista), init = o.init || 'inteligente';
    const esc = init === 'ceros' ? 0 : init === 'pequena' ? 0.01 : init === 'grande' ? 2 : relu ? Math.sqrt(2 / this.ent) : Math.sqrt(2 / (this.ent + this.n));
    this.W = param(this.n * this.ent, true); this.b = param(this.n, false); llenar(this.W, esc, r);
    if (init === 'inteligente' && relu) this.b.w.fill(0.01); /* sesgo pequeño positivo: que ReLU arranque «despierta» */
    this.params = [this.W, this.b]; return this.formaSal;
  }
  adelante(X) {
    this.X = X; const n = this.n, E = this.ent, T = this.T, W = this.W.w, b = this.b.w;
    return X.map(x => { const y = new Float64Array(T * n); for (let t = 0; t < T; t++) for (let j = 0; j < n; j++) { let s = b[j]; const o = j * E, xo = t * E; for (let i = 0; i < E; i++) s += W[o + i] * x[xo + i]; y[t * n + j] = s; } return y; });
  }
  atras(dY) {
    const n = this.n, E = this.ent, T = this.T, W = this.W.w, gW = this.W.g, gb = this.b.g;
    return this.X.map((x, k) => { const dy = dY[k], dx = new Float64Array(T * E);
      for (let t = 0; t < T; t++) for (let j = 0; j < n; j++) { const d = dy[t * n + j]; if (d === 0) continue; gb[j] += d; const o = j * E, xo = t * E; for (let i = 0; i < E; i++) { gW[o + i] += d * x[xo + i]; dx[xo + i] += W[o + i] * d; } }
      return dx; });
  }
}
/* Densa(16, 'relu') = capa densa + activación, como en Keras */
const Densa = (n, act, pista) => act && act !== 'softmax' ? [new CapaDensa(n, pista || act), new Activacion(act)] : act === 'softmax' ? [new CapaDensa(n, 'lineal'), new Softmax()] : [new CapaDensa(n, pista)];

class Activacion extends Capa {
  constructor(nombre) { super(); this.nombre = 'Activacion(' + nombre + ')'; this.a = ACT[nombre]; this.etiqueta = 'Activación'; this.activa = nombre; }
  adelante(X) { this.Z = X; const f = this.a.f; return X.map(z => { const y = new Float64Array(z.length); for (let i = 0; i < z.length; i++) y[i] = f(z[i]); this.ult = y; return y; }); }
  atras(dY) { const d = this.a.d; return dY.map((dy, k) => { const z = this.Z[k], dx = new Float64Array(dy.length); for (let i = 0; i < dy.length; i++) dx[i] = dy[i] * d(z[i]); return dx; }); }
}
/* Softmax por grupos (último eje): convierte números en probabilidades que suman 1 */
class Softmax extends Capa {
  construir(forma) { this.formaEnt = this.formaSal = forma; this.g = forma[forma.length - 1]; return forma; }
  adelante(X) { const g = this.g; this.P = X.map(z => { const p = new Float64Array(z.length); for (let o = 0; o < z.length; o += g) { let m = -Infinity; for (let i = 0; i < g; i++) m = Math.max(m, z[o + i]); let s = 0; for (let i = 0; i < g; i++) { p[o + i] = Math.exp(z[o + i] - m); s += p[o + i]; } for (let i = 0; i < g; i++) p[o + i] /= s; } return p; }); return this.P; }
  atras(dY) { const g = this.g; return dY.map((dp, k) => { const p = this.P[k], dz = new Float64Array(p.length); for (let o = 0; o < p.length; o += g) { let s = 0; for (let i = 0; i < g; i++) s += dp[o + i] * p[o + i]; for (let i = 0; i < g; i++) dz[o + i] = p[o + i] * (dp[o + i] - s); } return dz; }); }
}
/* Dropout (invertido): al entrenar apaga neuronas al azar y escala el resto por 1/(1−p); al predecir no hace nada */
class Dropout extends Capa {
  constructor(p) { super(); this.p = p; this.nombre = 'Dropout'; this.etiqueta = 'Dropout'; }
  construir(forma, r) { this.r = r; return super.construir(forma); }
  adelante(X, entrenar) {
    if (!entrenar || this.p <= 0) { this.M = null; return X; }
    const keep = 1 - this.p; this.M = X.map(x => Float64Array.from(x, () => this.r() < keep ? 1 / keep : 0));
    return X.map((x, k) => x.map((v, i) => v * this.M[k][i]));
  }
  atras(dY) { return this.M ? dY.map((d, k) => d.map((v, i) => v * this.M[k][i])) : dY; }
}
/* Normalización por lotes: en cada paso deja cada característica con media 0 y varianza 1 usando el lote, y luego la reescala (γ, β).
   Al predecir usa las medias y varianzas acumuladas durante el entrenamiento. */
class NormLotes extends Capa {
  constructor(momento = 0.9) { super(); this.mom = momento; this.nombre = 'NormLotes'; this.etiqueta = 'Normalización'; this.eps = 1e-5; }
  construir(forma) { super.construir(forma); const n = prod(forma); this.n = n; this.gamma = param(n, false); this.beta = param(n, false); this.gamma.w.fill(1); this.media = ceros(n); this.varianza = new Float64Array(n).fill(1); this.params = [this.gamma, this.beta]; return forma; }
  adelante(X, entrenar) {
    const n = this.n, m = X.length, usaLote = entrenar && m > 1; let mu = this.media, va = this.varianza;
    if (usaLote) {
      mu = ceros(n); va = ceros(n);
      for (const x of X) for (let i = 0; i < n; i++) mu[i] += x[i] / m;
      for (const x of X) for (let i = 0; i < n; i++) { const d = x[i] - mu[i]; va[i] += d * d / m; }
      for (let i = 0; i < n; i++) { this.media[i] = this.mom * this.media[i] + (1 - this.mom) * mu[i]; this.varianza[i] = this.mom * this.varianza[i] + (1 - this.mom) * va[i]; }
    }
    this.inv = Float64Array.from(va, v => 1 / Math.sqrt(v + this.eps)); this.usaLote = usaLote; this.xh = [];
    return X.map(x => { const xh = new Float64Array(n), y = new Float64Array(n); for (let i = 0; i < n; i++) { xh[i] = (x[i] - mu[i]) * this.inv[i]; y[i] = this.gamma.w[i] * xh[i] + this.beta.w[i]; } this.xh.push(xh); return y; });
  }
  atras(dY) {
    const n = this.n, m = dY.length, g = this.gamma.w, inv = this.inv;
    const sdx = ceros(n), sdxx = ceros(n);
    dY.forEach((dy, k) => { const xh = this.xh[k]; for (let i = 0; i < n; i++) { this.gamma.g[i] += dy[i] * xh[i]; this.beta.g[i] += dy[i]; const dxh = dy[i] * g[i]; sdx[i] += dxh; sdxx[i] += dxh * xh[i]; } });
    return dY.map((dy, k) => { const xh = this.xh[k], dx = new Float64Array(n); for (let i = 0; i < n; i++) { const dxh = dy[i] * g[i]; dx[i] = this.usaLote ? inv[i] / m * (m * dxh - sdx[i] - xh[i] * sdxx[i]) : dxh * inv[i]; } return dx; });
  }
}
/* Normalización por capa (la de los transformers): normaliza cada posición por separado, sin depender del lote */
class NormCapa extends Capa {
  construir(forma) { super.construir(forma); this.d = forma[forma.length - 1]; this.gamma = param(this.d, false); this.beta = param(this.d, false); this.gamma.w.fill(1); this.params = [this.gamma, this.beta]; this.eps = 1e-5; this.etiqueta = 'Normalización'; return forma; }
  adelante(X) {
    const d = this.d; this.C = [];
    return X.map(x => { const y = new Float64Array(x.length), xh = new Float64Array(x.length), inv = ceros(x.length / d);
      for (let o = 0, p = 0; o < x.length; o += d, p++) { let mu = 0, va = 0; for (let i = 0; i < d; i++) mu += x[o + i] / d; for (let i = 0; i < d; i++) va += (x[o + i] - mu) ** 2 / d; inv[p] = 1 / Math.sqrt(va + this.eps); for (let i = 0; i < d; i++) { xh[o + i] = (x[o + i] - mu) * inv[p]; y[o + i] = this.gamma.w[i] * xh[o + i] + this.beta.w[i]; } }
      this.C.push({ xh, inv }); return y; });
  }
  atras(dY) {
    const d = this.d;
    return dY.map((dy, k) => { const { xh, inv } = this.C[k], dx = new Float64Array(dy.length);
      for (let o = 0, p = 0; o < dy.length; o += d, p++) { let s1 = 0, s2 = 0; for (let i = 0; i < d; i++) { this.gamma.g[i] += dy[o + i] * xh[o + i]; this.beta.g[i] += dy[o + i]; const dxh = dy[o + i] * this.gamma.w[i]; s1 += dxh; s2 += dxh * xh[o + i]; }
        for (let i = 0; i < d; i++) dx[o + i] = inv[p] * (dy[o + i] * this.gamma.w[i] - s1 / d - xh[o + i] * s2 / d); }
      return dx; });
  }
}

/* ---------- Convolucional: filtros pequeños que se deslizan por la imagen (entrada [canales, alto, ancho]) ---------- */
class Conv2D extends Capa {
  constructor(filtros, k = 3) { super(); this.F = filtros; this.k = k; this.nombre = 'Conv2D'; this.etiqueta = 'Convolución'; }
  construir(forma, r) {
    [this.C, this.H, this.Wd] = forma; this.oh = this.H - this.k + 1; this.ow = this.Wd - this.k + 1; this.formaEnt = forma; this.formaSal = [this.F, this.oh, this.ow];
    this.K = param(this.F * this.C * this.k * this.k, true); this.b = param(this.F, false); llenar(this.K, Math.sqrt(2 / (this.C * this.k * this.k)), r); this.params = [this.K, this.b]; return this.formaSal;
  }
  adelante(X) {
    this.X = X; const { F, C, H, Wd, k, oh, ow } = this, K = this.K.w, b = this.b.w;
    return X.map(x => { const y = new Float64Array(F * oh * ow);
      for (let f = 0; f < F; f++) for (let yy = 0; yy < oh; yy++) for (let xx = 0; xx < ow; xx++) { let s = b[f]; for (let c = 0; c < C; c++) for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) s += K[((f * C + c) * k + dy) * k + dx] * x[(c * H + yy + dy) * Wd + xx + dx]; y[(f * oh + yy) * ow + xx] = s; }
      return y; });
  }
  atras(dY) {
    const { F, C, H, Wd, k, oh, ow } = this, K = this.K.w, gK = this.K.g, gb = this.b.g;
    return this.X.map((x, n) => { const dy = dY[n], dxs = new Float64Array(C * H * Wd);
      for (let f = 0; f < F; f++) for (let yy = 0; yy < oh; yy++) for (let xx = 0; xx < ow; xx++) { const d = dy[(f * oh + yy) * ow + xx]; if (d === 0) continue; gb[f] += d; for (let c = 0; c < C; c++) for (let a = 0; a < k; a++) for (let e = 0; e < k; e++) { const ki = ((f * C + c) * k + a) * k + e, xi = (c * H + yy + a) * Wd + xx + e; gK[ki] += d * x[xi]; dxs[xi] += K[ki] * d; } }
      return dxs; });
  }
}
/* Agrupación máxima: se queda con el valor más fuerte de cada cuadrito (hace la red tolerante a pequeños movimientos) */
class MaxPool2D extends Capa {
  constructor(p = 2) { super(); this.p = p; this.nombre = 'MaxPool2D'; this.etiqueta = 'Agrupación'; }
  construir(forma) { [this.C, this.H, this.Wd] = forma; this.oh = Math.floor(this.H / this.p); this.ow = Math.floor(this.Wd / this.p); this.formaEnt = forma; this.formaSal = [this.C, this.oh, this.ow]; return this.formaSal; }
  adelante(X) {
    const { C, H, Wd, p, oh, ow } = this; this.I = [];
    return X.map(x => { const y = new Float64Array(C * oh * ow), idx = new Int32Array(C * oh * ow);
      for (let c = 0; c < C; c++) for (let yy = 0; yy < oh; yy++) for (let xx = 0; xx < ow; xx++) { let mejor = -Infinity, bi = 0; for (let a = 0; a < p; a++) for (let e = 0; e < p; e++) { const i = (c * H + yy * p + a) * Wd + xx * p + e; if (x[i] > mejor) { mejor = x[i]; bi = i; } } const o = (c * oh + yy) * ow + xx; y[o] = mejor; idx[o] = bi; }
      this.I.push(idx); return y; });
  }
  atras(dY) { const { C, H, Wd } = this; return dY.map((dy, k) => { const dx = new Float64Array(C * H * Wd), idx = this.I[k]; for (let o = 0; o < dy.length; o++) dx[idx[o]] += dy[o]; return dx; }); }
}
class Aplanar extends Capa { construir(forma) { this.formaEnt = forma; this.formaSal = [prod(forma)]; this.nombre = 'Aplanar'; return this.formaSal; } }

/* ---------- Recurrentes: leen una secuencia paso a paso con una «memoria» (entrada [T, d]; devuelven el último estado). ----------
   La retropropagación va hacia atrás en el tiempo (BPTT). */
class RNNSimple extends Capa {
  constructor(h) { super(); this.h = h; this.nombre = 'SimpleRNN'; this.etiqueta = 'RNN'; }
  construir(forma, r) { [this.T, this.D] = forma; const { h, D } = this; this.formaEnt = forma; this.formaSal = [h];
    this.Wx = param(h * D, true); this.Wh = param(h * h, true); this.b = param(h, false); llenar(this.Wx, Math.sqrt(1 / D), r); llenar(this.Wh, Math.sqrt(1 / h), r); this.params = [this.Wx, this.Wh, this.b]; return this.formaSal; }
  adelante(X) {
    const { T, D, h } = this, Wx = this.Wx.w, Wh = this.Wh.w, b = this.b.w; this.S = []; this.xs = X;
    return X.map(x => { const H = [ceros(h)];
      for (let t = 0; t < T; t++) { const hp = H[t], hn = new Float64Array(h); for (let j = 0; j < h; j++) { let s = b[j]; for (let i = 0; i < D; i++) s += Wx[j * D + i] * x[t * D + i]; for (let i = 0; i < h; i++) s += Wh[j * h + i] * hp[i]; hn[j] = Math.tanh(s); } H.push(hn); }
      this.S.push(H); return H[T]; });
  }
  atras(dY) {
    const { T, D, h } = this, Wx = this.Wx.w, Wh = this.Wh.w;
    return this.S.map((H, k) => { const x = this.xs[k], dx = new Float64Array(T * D); let dh = Float64Array.from(dY[k]);
      for (let t = T - 1; t >= 0; t--) { const ht = H[t + 1], hp = H[t], dz = new Float64Array(h), dhp = ceros(h); for (let j = 0; j < h; j++) dz[j] = dh[j] * (1 - ht[j] * ht[j]);
        for (let j = 0; j < h; j++) { const d = dz[j]; this.b.g[j] += d; for (let i = 0; i < D; i++) { this.Wx.g[j * D + i] += d * x[t * D + i]; dx[t * D + i] += Wx[j * D + i] * d; } for (let i = 0; i < h; i++) { this.Wh.g[j * h + i] += d * hp[i]; dhp[i] += Wh[j * h + i] * d; } }
        dh = dhp; }
      return dx; });
  }
}

/* LSTM: tiene una «celda de memoria» con tres compuertas (olvidar, entrada, salida) que deciden qué guardar, qué tirar y qué mostrar.
   Así el gradiente puede viajar mucho tiempo sin desvanecerse. */
class LSTM extends Capa {
  constructor(h) { super(); this.h = h; this.nombre = 'LSTM'; this.etiqueta = 'LSTM'; }
  construir(forma, r) { [this.T, this.D] = forma; const { h, D } = this; this.formaEnt = forma; this.formaSal = [h];
    this.Wx = param(4 * h * D, true); this.Wh = param(4 * h * h, true); this.b = param(4 * h, false); llenar(this.Wx, Math.sqrt(1 / D), r); llenar(this.Wh, Math.sqrt(1 / h), r);
    for (let j = 0; j < h; j++) this.b.w[h + j] = 1; /* sesgo de la compuerta de olvido = 1: al principio recuerda todo */
    this.params = [this.Wx, this.Wh, this.b]; return this.formaSal; }
  adelante(X) {
    const { T, D, h } = this, Wx = this.Wx.w, Wh = this.Wh.w, b = this.b.w; this.xs = X; this.S = [];
    return X.map(x => { const pasos = []; let hp = ceros(h), cp = ceros(h);
      for (let t = 0; t < T; t++) { const gi = ceros(h), gf = ceros(h), gg = ceros(h), go = ceros(h), c = ceros(h), tc = ceros(h), hn = ceros(h);
        for (let j = 0; j < h; j++) { const a = [b[j], b[h + j], b[2 * h + j], b[3 * h + j]];
          for (let q = 0; q < 4; q++) { const r0 = (q * h + j); for (let i = 0; i < D; i++) a[q] += Wx[r0 * D + i] * x[t * D + i]; for (let i = 0; i < h; i++) a[q] += Wh[r0 * h + i] * hp[i]; }
          gi[j] = sig(a[0]); gf[j] = sig(a[1]); gg[j] = Math.tanh(a[2]); go[j] = sig(a[3]); c[j] = gf[j] * cp[j] + gi[j] * gg[j]; tc[j] = Math.tanh(c[j]); hn[j] = go[j] * tc[j]; }
        pasos.push({ gi, gf, gg, go, c, tc, hp, cp }); hp = hn; cp = c; }
      this.S.push(pasos); return hp; });
  }
  atras(dY) {
    const { T, D, h } = this, Wx = this.Wx.w, Wh = this.Wh.w;
    return this.S.map((pasos, k) => { const x = this.xs[k], dx = new Float64Array(T * D); let dh = Float64Array.from(dY[k]), dc = ceros(h);
      for (let t = T - 1; t >= 0; t--) { const { gi, gf, gg, go, tc, hp, cp } = pasos[t], da = ceros(4 * h), dcp = ceros(h);
        for (let j = 0; j < h; j++) { const dO = dh[j] * tc[j], dcc = dc[j] + dh[j] * go[j] * (1 - tc[j] * tc[j]);
          da[j] = dcc * gg[j] * gi[j] * (1 - gi[j]); da[h + j] = dcc * cp[j] * gf[j] * (1 - gf[j]); da[2 * h + j] = dcc * gi[j] * (1 - gg[j] * gg[j]); da[3 * h + j] = dO * go[j] * (1 - go[j]); dcp[j] = dcc * gf[j]; }
        const dhp = ceros(h);
        for (let r0 = 0; r0 < 4 * h; r0++) { const d = da[r0]; this.b.g[r0] += d; for (let i = 0; i < D; i++) { this.Wx.g[r0 * D + i] += d * x[t * D + i]; dx[t * D + i] += Wx[r0 * D + i] * d; } for (let i = 0; i < h; i++) { this.Wh.g[r0 * h + i] += d * hp[i]; dhp[i] += Wh[r0 * h + i] * d; } }
        dh = dhp; dc = dcp; }
      return dx; });
  }
}
/* GRU: versión más simple de la LSTM, con dos compuertas (actualizar y reiniciar) */
class GRU extends Capa {
  constructor(h) { super(); this.h = h; this.nombre = 'GRU'; this.etiqueta = 'GRU'; }
  construir(forma, r) { [this.T, this.D] = forma; const { h, D } = this; this.formaEnt = forma; this.formaSal = [h];
    this.Wx = param(3 * h * D, true); this.Wh = param(3 * h * h, true); this.b = param(3 * h, false); llenar(this.Wx, Math.sqrt(1 / D), r); llenar(this.Wh, Math.sqrt(1 / h), r); this.params = [this.Wx, this.Wh, this.b]; return this.formaSal; }
  adelante(X) {
    const { T, D, h } = this, Wx = this.Wx.w, Wh = this.Wh.w, b = this.b.w; this.xs = X; this.S = [];
    return X.map(x => { const pasos = []; let hp = ceros(h);
      for (let t = 0; t < T; t++) { const z = ceros(h), rr = ceros(h), n = ceros(h), u = ceros(h), hn = ceros(h);
        for (let j = 0; j < h; j++) { let az = b[j], ar = b[h + j], ax = b[2 * h + j], au = 0;
          for (let i = 0; i < D; i++) { const xi = x[t * D + i]; az += Wx[j * D + i] * xi; ar += Wx[(h + j) * D + i] * xi; ax += Wx[(2 * h + j) * D + i] * xi; }
          for (let i = 0; i < h; i++) { az += Wh[j * h + i] * hp[i]; ar += Wh[(h + j) * h + i] * hp[i]; au += Wh[(2 * h + j) * h + i] * hp[i]; }
          z[j] = sig(az); rr[j] = sig(ar); u[j] = au; n[j] = Math.tanh(ax + rr[j] * au); hn[j] = (1 - z[j]) * n[j] + z[j] * hp[j]; }
        pasos.push({ z, r: rr, n, u, hp }); hp = hn; }
      this.S.push(pasos); return hp; });
  }
  atras(dY) {
    const { T, D, h } = this, Wx = this.Wx.w, Wh = this.Wh.w;
    return this.S.map((pasos, k) => { const x = this.xs[k], dx = new Float64Array(T * D); let dh = Float64Array.from(dY[k]);
      for (let t = T - 1; t >= 0; t--) { const { z, r, n, u, hp } = pasos[t], dhp = ceros(h), daz = ceros(h), dar = ceros(h), dan = ceros(h), du = ceros(h);
        for (let j = 0; j < h; j++) { const dn = dh[j] * (1 - z[j]), dz = dh[j] * (hp[j] - n[j]); dhp[j] += dh[j] * z[j]; dan[j] = dn * (1 - n[j] * n[j]); const dr = dan[j] * u[j]; du[j] = dan[j] * r[j]; daz[j] = dz * z[j] * (1 - z[j]); dar[j] = dr * r[j] * (1 - r[j]); }
        for (let j = 0; j < h; j++) { this.b.g[j] += daz[j]; this.b.g[h + j] += dar[j]; this.b.g[2 * h + j] += dan[j];
          for (let i = 0; i < D; i++) { const xi = x[t * D + i]; this.Wx.g[j * D + i] += daz[j] * xi; this.Wx.g[(h + j) * D + i] += dar[j] * xi; this.Wx.g[(2 * h + j) * D + i] += dan[j] * xi; dx[t * D + i] += Wx[j * D + i] * daz[j] + Wx[(h + j) * D + i] * dar[j] + Wx[(2 * h + j) * D + i] * dan[j]; }
          for (let i = 0; i < h; i++) { this.Wh.g[j * h + i] += daz[j] * hp[i]; this.Wh.g[(h + j) * h + i] += dar[j] * hp[i]; this.Wh.g[(2 * h + j) * h + i] += du[j] * hp[i]; dhp[i] += Wh[j * h + i] * daz[j] + Wh[(h + j) * h + i] * dar[j] + Wh[(2 * h + j) * h + i] * du[j]; } }
        dh = dhp; }
      return dx; });
  }
}

/* ---------- Transformer: embeddings, atención, bloques residuales ---------- */
/* Embedding: cada número (token) se convierte en un vector aprendido, más un vector aprendido de su posición */
class Embedding extends Capa {
  constructor(vocab, d) { super(); this.vocab = vocab; this.d = d; this.nombre = 'Embedding'; this.etiqueta = 'Embedding'; }
  construir(forma, r) { this.T = forma[0]; this.formaEnt = forma; this.formaSal = [this.T, this.d]; this.E = param(this.vocab * this.d, true); this.P = param(this.T * this.d, true); llenar(this.E, 0.3, r); llenar(this.P, 0.3, r); this.params = [this.E, this.P]; return this.formaSal; }
  adelante(X) { this.X = X; const { T, d } = this; return X.map(x => { const y = new Float64Array(T * d); for (let t = 0; t < T; t++) for (let i = 0; i < d; i++) y[t * d + i] = this.E.w[x[t] * d + i] + this.P.w[t * d + i]; return y; }); }
  atras(dY) { const { T, d } = this; this.X.forEach((x, k) => { for (let t = 0; t < T; t++) for (let i = 0; i < d; i++) { this.E.g[x[t] * d + i] += dY[k][t * d + i]; this.P.g[t * d + i] += dY[k][t * d + i]; } }); return null; }
}
/* Autoatención (una cabeza): cada posición decide a cuáles otras posiciones mirar.
   Q = «qué busco», K = «qué ofrezco», V = «qué contenido doy».  Atención = softmax(Q·Kᵀ/√d) · V */
class AtencionPropia extends Capa {
  constructor() { super(); this.nombre = 'Atención'; this.etiqueta = 'Atención'; }
  construir(forma, r) { [this.T, this.D] = forma; const D = this.D; this.formaEnt = this.formaSal = forma;
    this.Wq = param(D * D, true); this.Wk = param(D * D, true); this.Wv = param(D * D, true); this.Wo = param(D * D, true); [this.Wq, this.Wk, this.Wv, this.Wo].forEach(p => llenar(p, Math.sqrt(1 / D), r)); this.params = [this.Wq, this.Wk, this.Wv, this.Wo]; return forma; }
  adelante(X) {
    const { T, D } = this, s = 1 / Math.sqrt(D); this.C = []; this.As = [];
    const mul = (x, W) => { const y = new Float64Array(T * D); for (let t = 0; t < T; t++) for (let j = 0; j < D; j++) { let a = 0; for (let i = 0; i < D; i++) a += x[t * D + i] * W[i * D + j]; y[t * D + j] = a; } return y; };
    return X.map(x => { const Q = mul(x, this.Wq.w), K = mul(x, this.Wk.w), V = mul(x, this.Wv.w), A = new Float64Array(T * T), O = new Float64Array(T * D);
      for (let t = 0; t < T; t++) { let m = -Infinity; for (let u = 0; u < T; u++) { let a = 0; for (let j = 0; j < D; j++) a += Q[t * D + j] * K[u * D + j]; A[t * T + u] = a * s; m = Math.max(m, A[t * T + u]); } let sm = 0; for (let u = 0; u < T; u++) { A[t * T + u] = Math.exp(A[t * T + u] - m); sm += A[t * T + u]; } for (let u = 0; u < T; u++) A[t * T + u] /= sm; }
      for (let t = 0; t < T; t++) for (let j = 0; j < D; j++) { let a = 0; for (let u = 0; u < T; u++) a += A[t * T + u] * V[u * D + j]; O[t * D + j] = a; }
      this.C.push({ x, Q, K, V, A, O }); this.As.push(A); return mul(O, this.Wo.w); });
  }
  atras(dY) {
    const { T, D } = this, s = 1 / Math.sqrt(D);
    return dY.map((dy, k) => { const { x, Q, K, V, A, O } = this.C[k], dO = new Float64Array(T * D), dA = new Float64Array(T * T), dV = new Float64Array(T * D), dS = new Float64Array(T * T), dQ = new Float64Array(T * D), dK = new Float64Array(T * D), dx = new Float64Array(T * D);
      for (let t = 0; t < T; t++) for (let i = 0; i < D; i++) { let a = 0; for (let j = 0; j < D; j++) { a += dy[t * D + j] * this.Wo.w[i * D + j]; this.Wo.g[i * D + j] += O[t * D + i] * dy[t * D + j]; } dO[t * D + i] = a; }
      for (let t = 0; t < T; t++) for (let u = 0; u < T; u++) { let a = 0; for (let j = 0; j < D; j++) a += dO[t * D + j] * V[u * D + j]; dA[t * T + u] = a; }
      for (let u = 0; u < T; u++) for (let j = 0; j < D; j++) { let a = 0; for (let t = 0; t < T; t++) a += A[t * T + u] * dO[t * D + j]; dV[u * D + j] = a; }
      for (let t = 0; t < T; t++) { let q = 0; for (let u = 0; u < T; u++) q += dA[t * T + u] * A[t * T + u]; for (let u = 0; u < T; u++) dS[t * T + u] = A[t * T + u] * (dA[t * T + u] - q) * s; }
      for (let t = 0; t < T; t++) for (let j = 0; j < D; j++) { let a = 0; for (let u = 0; u < T; u++) a += dS[t * T + u] * K[u * D + j]; dQ[t * D + j] = a; }
      for (let u = 0; u < T; u++) for (let j = 0; j < D; j++) { let a = 0; for (let t = 0; t < T; t++) a += dS[t * T + u] * Q[t * D + j]; dK[u * D + j] = a; }
      for (let t = 0; t < T; t++) for (let i = 0; i < D; i++) { let a = 0; for (let j = 0; j < D; j++) { const q = dQ[t * D + j], kk = dK[t * D + j], v = dV[t * D + j]; this.Wq.g[i * D + j] += x[t * D + i] * q; this.Wk.g[i * D + j] += x[t * D + i] * kk; this.Wv.g[i * D + j] += x[t * D + i] * v; a += q * this.Wq.w[i * D + j] + kk * this.Wk.w[i * D + j] + v * this.Wv.w[i * D + j]; } dx[t * D + i] = a; }
      return dx; });
  }
}
/* Residual: y = x + f(x). El «atajo» deja pasar el gradiente sin pérdida y permite apilar muchos bloques */
class Residual extends Capa {
  constructor(capas) { super(); this.dentro = [capas].flat(Infinity); this.nombre = 'Residual'; this.etiqueta = 'Residual'; }
  construir(forma, r, o) { this.formaEnt = this.formaSal = forma; let f = forma; for (const c of this.dentro) f = c.construir(f, r, o); return forma; }
  adelante(X, entrenar) { let a = X; for (const c of this.dentro) a = c.adelante(a, entrenar); return a.map((y, k) => y.map((v, i) => v + X[k][i])); }
  atras(dY) { let d = dY; for (let i = this.dentro.length - 1; i >= 0; i--) d = this.dentro[i].atras(d); return d.map((v, k) => v.map((x, i) => x + dY[k][i])); }
  todos() { return this.dentro.flatMap(c => c.todos()); }
  capasInternas() { return [this, ...this.dentro.flatMap(c => c.capasInternas())]; }
}
/* Bloque de transformer: [norma → atención] + atajo, luego [norma → red densa por posición] + atajo */
const BloqueTransformer = (d, ffn) => [new Residual([new NormCapa(), new AtencionPropia()]), new Residual([new NormCapa(), Densa(ffn, 'gelu'), new CapaDensa(d, 'lineal')])];

/* ---------- El modelo ---------- */
class Secuencial {
  /* capas: lista (se aplana). forma: forma de UNA muestra, p. ej. [2], [1,8,8] o [T, d]. opciones: { init: 'inteligente' | 'pequena' | 'grande' | 'ceros' } */
  constructor(capas, forma, r, o = {}) {
    this.capas = [capas].flat(Infinity); this.r = r; this.t = 0; this.formaEnt = forma; let f = forma;
    for (const c of this.capas) f = c.construir(f, r, o);
    this.formaSal = f; this.cfg = { perdida: 'binary_crossentropy', optimizador: 'adam', l2: 0, clipnorm: 5 };
  }
  compilar(cfg) { Object.assign(this.cfg, cfg); return this; }
  todasCapas() { return this.capas.flatMap(c => c.capasInternas()); }
  parametros() { return this.capas.flatMap(c => c.todos()); }
  nParametros() { return this.parametros().reduce((a, p) => a + p.w.length, 0); }
  adelante(X, entrenar) { let a = X; this.salidas = []; for (const c of this.capas) { a = c.adelante(a, entrenar); if (this.guardar) this.salidas.push(a); } return a; }
  predecir(x) { return this.adelante([x], false)[0]; }
  /* Error. «binary_crossentropy» y «categorical_crossentropy» castigan más lo muy seguro y equivocado; «mse» = ½(real − pred)² */
  perdidaYGradiente(out, Y) {
    const n = out.length, tipo = this.cfg.perdida; let L = 0; const d = out.map(o => new Float64Array(o.length));
    if (tipo === 'categorical_crossentropy') { const g = this.formaSal[this.formaSal.length - 1];
      out.forEach((o, k) => { const G = o.length / g; for (let q = 0; q < G; q++) { const p = o[q * g + Y[k][q]] + 1e-12; L += -Math.log(p) / (n * G); d[k][q * g + Y[k][q]] = -1 / p / (n * G); } }); return { L, d }; }
    out.forEach((o, k) => { for (let i = 0; i < o.length; i++) { const y = Y[k][i], len = o.length;
      if (tipo === 'mse') { const e = y - o[i]; L += 0.5 * e * e / (n * len); d[k][i] = -e / (n * len); }
      else { const p = Math.min(1 - 1e-7, Math.max(1e-7, o[i])); L += -(y * Math.log(p) + (1 - y) * Math.log(1 - p)) / (n * len); d[k][i] = (p - y) / (p * (1 - p)) / (n * len); } } });
    return { L, d };
  }
  /* Calcula los gradientes de un lote (retropropagación). Devuelve la pérdida. */
  gradientes(X, Y) {
    for (const p of this.parametros()) p.g.fill(0);
    const out = this.adelante(X, true), { L, d } = this.perdidaYGradiente(out, Y);
    let g = d; for (let i = this.capas.length - 1; i >= 0; i--) { g = this.capas[i].atras(g); if (g === null) break; }
    return L;
  }
  /* Un paso del optimizador: sgd (descenso de gradiente), momentum, rmsprop (tasa adaptativa) o adam (momentum + rmsprop) */
  paso(X, Y, lr) {
    const L = this.gradientes(X, Y), ps = this.parametros(), { optimizador: opt, l2, clipnorm } = this.cfg; this.t++;
    let esc = 1; if (clipnorm > 0) { let s = 0; for (const p of ps) for (let i = 0; i < p.g.length; i++) s += p.g[i] * p.g[i]; const nr = Math.sqrt(s); if (nr > clipnorm) esc = clipnorm / nr; }
    const b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, this.t), c2 = 1 - Math.pow(b2, this.t);
    for (const p of ps) for (let i = 0; i < p.w.length; i++) {
      const g = p.g[i] * esc + (p.decae ? l2 * p.w[i] : 0);
      if (opt === 'sgd') p.w[i] -= lr * g;
      else if (opt === 'momentum') { p.m[i] = 0.9 * p.m[i] + g; p.w[i] -= lr * p.m[i]; }
      else if (opt === 'rmsprop') { p.v[i] = 0.9 * p.v[i] + 0.1 * g * g; p.w[i] -= lr * g / (Math.sqrt(p.v[i]) + 1e-7); }
      else { p.m[i] = b1 * p.m[i] + (1 - b1) * g; p.v[i] = b2 * p.v[i] + (1 - b2) * g * g; p.w[i] -= lr * (p.m[i] / c1) / (Math.sqrt(p.v[i] / c2) + 1e-8); }
    }
    return L;
  }
  /* Una época = recorrer todos los datos una vez, en lotes (tam = 0 → todos de una vez) */
  entrenarEpoca(X, Y, tam, lr) {
    const n = X.length, idx = X.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const B = tam || n; let tot = 0;
    for (let s = 0; s < n; s += B) { const ii = idx.slice(s, s + B); tot += this.paso(ii.map(i => X[i]), ii.map(i => Y[i]), lr) * ii.length; }
    return tot / n;
  }
  /* Evalúa sin dropout y con las estadísticas guardadas de la normalización */
  evaluar(X, Y) {
    let L = 0, ok = 0, tot = 0, err = 0; const tipo = this.cfg.perdida;
    for (let s = 0; s < X.length; s += 64) { const xs = X.slice(s, s + 64), ys = Y.slice(s, s + 64), out = this.adelante(xs, false); L += this.perdidaYGradiente(out, ys).L * xs.length;
      out.forEach((o, k) => { if (tipo === 'categorical_crossentropy') { const g = this.formaSal[this.formaSal.length - 1], G = o.length / g; for (let q = 0; q < G; q++) { let b = 0; for (let i = 1; i < g; i++) if (o[q * g + i] > o[q * g + b]) b = i; if (b === ys[k][q]) ok++; tot++; err += 1 - o[q * g + ys[k][q]]; } }
        else for (let i = 0; i < o.length; i++) { if ((o[i] >= 0.5 ? 1 : 0) === ys[k][i]) ok++; tot++; err += Math.abs(ys[k][i] - o[i]); } }); }
    return { perdida: L / X.length, precision: ok / tot, error: err / tot };
  }
  /* Como model.summary() de Keras */
  resumen() { const f = [['Entrada', this.formaEnt.join('×'), 0]]; let forma = this.formaEnt; for (const c of this.todasCapas().filter(c => !(c instanceof Residual))) { f.push([c.nombre, (c.formaSal || forma).join('×'), c.params.reduce((a, p) => a + p.w.length, 0)]); forma = c.formaSal || forma; } return f.map(x => x[0].padEnd(22) + String(x[1]).padEnd(12) + (x[2] ? x[2] + ' parámetros' : '')).join('\n') + '\nTotal: ' + this.nParametros() + ' parámetros'; }
}
/*NUCLEO-FIN*/
if (typeof module !== 'undefined') module.exports = { azar, gauss, ACT, Secuencial, Densa, CapaDensa, Activacion, Softmax, Dropout, NormLotes, NormCapa, Conv2D, MaxPool2D, Aplanar, RNNSimple, LSTM, GRU, Embedding, AtencionPropia, Residual, BloqueTransformer, FAMILIA_RELU };

/*DATOS-INICIO*/
/* ---------- Datos de juguete (se generan solos, sin descargar nada) ---------- */
/* Puntos en el plano, dos clases */
function crearDatos(tipo, n, ruido, r) {
  const X = [], Y = [], u = () => r() * 2 - 1, ru = () => (r() * 2 - 1) * ruido;
  for (let k = 0; k < n; k++) {
    let x, y, c;
    if (tipo === 'xor') { do { x = u(); y = u(); } while (Math.abs(x) < 0.08 || Math.abs(y) < 0.08); c = (x > 0) !== (y > 0) ? 1 : 0; x += ru(); y += ru(); }
    else if (tipo === 'circulo') { c = k % 2; const ang = r() * 2 * Math.PI, rad = c ? r() * 0.42 : 0.68 + r() * 0.3; x = rad * Math.cos(ang) + ru(); y = rad * Math.sin(ang) + ru(); }
    else if (tipo === 'lunas') { c = k % 2; const ang = r() * Math.PI; x = (c ? 0.5 - 0.75 * Math.cos(ang) + 0.1 : 0.75 * Math.cos(ang) - 0.25) + ru(); y = (c ? 0.15 - 0.75 * Math.sin(ang) + 0.1 : 0.75 * Math.sin(ang) - 0.3) + ru(); }
    else { c = k % 2; const t = (0.1 + r() * 0.9) * 3.2 * Math.PI, rad = t / (3.2 * Math.PI) * 0.95; x = rad * Math.cos(t + c * Math.PI) + ru(); y = rad * Math.sin(t + c * Math.PI) + ru(); }
    X.push(Float64Array.of(Math.max(-1.1, Math.min(1.1, x)), Math.max(-1.1, Math.min(1.1, y)))); Y.push(Float64Array.of(c));
  }
  return { X, Y };
}
/* Imágenes de 8×8 con una forma en un lugar al azar: 0 línea horizontal, 1 línea vertical, 2 diagonal, 3 cuadrado hueco */
const FORMAS = ['línea horizontal', 'línea vertical', 'diagonal', 'cuadrado'];
function dibujarForma(clase, r, desx = null, desy = null) {
  const im = new Float64Array(64), on = (y, x) => { if (y >= 0 && y < 8 && x >= 0 && x < 8) im[y * 8 + x] = 0.8 + 0.2 * r(); };
  const ox = desx == null ? Math.floor(r() * 4) : desx, oy = desy == null ? Math.floor(r() * 4) : desy;
  if (clase === 0) for (let i = 0; i < 5; i++) on(oy + 1 + Math.floor(r() * 0) + 1, ox + i);
  else if (clase === 1) for (let i = 0; i < 5; i++) on(oy + i, ox + 1 + 1);
  else if (clase === 2) { const inv = r() < 0.5; for (let i = 0; i < 5; i++) on(oy + i, inv ? ox + 4 - i : ox + i); }
  else for (let i = 0; i < 4; i++) { on(oy, ox + i); on(oy + 3, ox + i); on(oy + i, ox); on(oy + i, ox + 3); }
  return im;
}
function crearImagenes(n, ruido, r, desx = null, desy = null) {
  const X = [], Y = [];
  for (let k = 0; k < n; k++) { const c = k % 4, im = dibujarForma(c, r, desx, desy); for (let i = 0; i < 64; i++) if (r() < ruido) im[i] = im[i] > 0.4 ? 0 : 0.6 + 0.4 * r(); X.push(im); Y.push(Float64Array.of(c)); }
  return { X, Y };
}
/* Tarea de memoria: al PRINCIPIO de la secuencia llega una señal (0 o 1); después hay T−1 pasos de ruido. Al final hay que decir cuál fue la señal. */
function crearMemoria(T, n, r) {
  const X = [], Y = [];
  for (let k = 0; k < n; k++) { const s = r() < 0.5 ? 0 : 1, x = new Float64Array(T * 3); x[s] = 1; for (let t = 1; t < T; t++) x[t * 3 + 2] = r() * 2 - 1; X.push(x); Y.push(Float64Array.of(s)); }
  return { X, Y };
}
/* Tarea de invertir: la secuencia de números sale al revés. Solo la atención lo resuelve limpio: cada posición debe mirar a la posición opuesta. */
function crearInvertir(T, vocab, n, r) {
  const X = [], Y = [];
  for (let k = 0; k < n; k++) { const x = Float64Array.from({ length: T }, () => Math.floor(r() * vocab)); X.push(x); Y.push(Float64Array.from(x).reverse()); }
  return { X, Y };
}
/*DATOS-FIN*/
if (typeof module !== 'undefined') Object.assign(module.exports, { crearDatos, crearImagenes, crearMemoria, crearInvertir, dibujarForma, FORMAS });
