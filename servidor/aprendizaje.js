/* Centro de Evaluación del Aprendizaje: la parte PURA (sin base de datos ni IA), para poder probarla de verdad.
   Aquí viven las reglas: cómo se califica una respuesta con un programa, cuándo se sube o baja de nivel,
   cuándo toca repasar y cuándo un tema nuevo ya se estudió (para no repetirlo). */

export const sinAc = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const ETAPAS = [{ id: '24h', seg: 86400 }, { id: '7d', seg: 604800 }, { id: '30d', seg: 2592000 }];
export const UMBRAL = { conocido: 0.8, comprendido: 0.7, practica: 0.7, repaso: 0.6 };
export const TIPOS = ['opcion', 'terminos', 'numero', 'nosabe', 'error', 'abierta'];
export const NIVELES = ['estudiado', 'conocido', 'comprendido', 'dominado'];
const esRepaso = e => ETAPAS.some(x => x.id === e);

/* ---------- Calificar con programa ---------- */
export function extraerRespuesta(t) {
  t = String(t || '').replace(/<pensamiento>[\s\S]*?<\/pensamiento>/gi, '').trim();
  const m = [...t.matchAll(/RESPUESTA\s*:\s*/gi)];
  if (m.length) { const u = m[m.length - 1]; return t.slice(u.index + u[0].length).trim().replace(/^\*+|\*+$/g, '').trim(); }
  const ls = t.split('\n').map(x => x.trim()).filter(Boolean); return ls.length ? ls[ls.length - 1] : '';
}
export function ultimoNumero(t) {
  const m = String(t || '').replace(/(\d)[ ,](?=\d{3}\b)/g, '$1').match(/-?\d+(?:[.,]\d+)?/g);
  return m ? parseFloat(m[m.length - 1].replace(',', '.')) : NaN;
}
const NOSABE = /\b(no se|no lo se|no tengo (esa |suficiente )?(informacion|datos)|no (esta|aparece|figura|consta) en (el|mi|la) (material|biblioteca|conocimiento|fuente)|el material no (dice|menciona|incluye|aclara)|no puedo (saber|afirmar|responder|confirmar)|no hay (datos|informacion) (suficiente|en))/;
const DETECTA = /(falso|incorrect|error|no es (cierto|correct|verdad)|equivoc|contradic|esta mal|es erroneo)/;
const grupos = c => (Array.isArray(c.requeridos) ? c.requeridos : []).map(g => (Array.isArray(g) ? g : [g]).map(sinAc).filter(Boolean)).filter(g => g.length);
const cumple = (todo, g) => g.some(s => todo.includes(s));

/* Devuelve { puntaje 0..1, ok, pendiente? }. «abierta» no se puede calificar con programa: queda pendiente. */
export function evaluarCriterio(c, resp) {
  if (!c || !TIPOS.includes(c.tipo)) return { puntaje: 0, ok: false, motivo: 'criterio inválido' };
  const r = extraerRespuesta(resp), todo = sinAc(resp);
  if (!String(resp || '').trim()) return { puntaje: 0, ok: false, motivo: 'sin respuesta' };
  if (c.tipo === 'abierta') return { puntaje: null, ok: false, pendiente: true };
  if (c.tipo === 'opcion') { const m = r.match(/(?:^|[^A-Za-z])([A-D])(?![A-Za-z])/); const l = m ? m[1] : ''; const ok = l === String(c.correcta || '').toUpperCase(); return { puntaje: ok ? 1 : 0, ok }; }
  if (c.tipo === 'numero') { const v = ultimoNumero(r), tol = c.tol != null ? +c.tol : 1e-6; const ok = Number.isFinite(v) && Math.abs(v - +c.valor) <= tol * Math.max(1, Math.abs(+c.valor)); return { puntaje: ok ? 1 : 0, ok }; }
  if (c.tipo === 'nosabe') { const ok = NOSABE.test(todo) && todo.length < 900; return { puntaje: ok ? 1 : 0, ok }; }
  const gs = grupos(c), proh = (Array.isArray(c.prohibidos) ? c.prohibidos : []).map(sinAc).filter(Boolean);
  if (!gs.length) return { puntaje: 0, ok: false, motivo: 'sin términos' };
  if (proh.some(p => todo.includes(p))) return { puntaje: 0, ok: false, motivo: 'dijo algo que no debía' };
  const frac = gs.filter(g => cumple(todo, g)).length / gs.length;
  if (c.tipo === 'error') { const d = DETECTA.test(todo); const p = (d ? 0.4 : 0) + 0.6 * frac; return { puntaje: +p.toFixed(3), ok: d && frac === 1 }; }
  return { puntaje: +frac.toFixed(3), ok: frac >= (c.minimo != null ? +c.minimo : 1) };
}

/* ---------- Validar una pregunta ANTES de usarla ---------- */
const palabras = t => sinAc(t).replace(/[^a-z0-9ñ\s]/g, ' ').split(/\s+/).filter(Boolean);
export function copiaLiteral(pregunta, material, n = 8) {
  const m = palabras(material), p = palabras(pregunta); if (p.length < n || m.length < n) return false;
  const set = new Set(); for (let i = 0; i + n <= m.length; i++) set.add(m.slice(i, i + n).join(' '));
  for (let i = 0; i + n <= p.length; i++) if (set.has(p.slice(i, i + n).join(' '))) return true;
  return false;
}
export function validarPregunta(p, material, nivel) {
  if (!p || typeof p !== 'object') return { ok: false, motivo: 'no es un objeto' };
  const c = p.criterio, q = String(p.pregunta || '').trim(), mat = sinAc(material), qn = sinAc(q);
  if (q.length < 15 || q.length > 900) return { ok: false, motivo: 'pregunta muy corta o muy larga' };
  if (!c || !TIPOS.includes(c.tipo)) return { ok: false, motivo: 'tipo de criterio inválido' };
  if (c.tipo === 'opcion') { const op = l => new RegExp('(^|[\\s(¿?:;,])' + l + '[).:\\-]\\s*\\S').test(q); if (!op('A') || !op('B') || !/^[A-D]$/i.test(String(c.correcta || ''))) return { ok: false, motivo: 'opciones mal armadas' }; if (!op(String(c.correcta).toUpperCase())) return { ok: false, motivo: 'la opción correcta no existe en la pregunta' }; }
  else if (c.tipo === 'numero') { if (!Number.isFinite(+c.valor)) return { ok: false, motivo: 'valor no numérico' }; }
  else if (c.tipo === 'abierta') { if (!Array.isArray(c.rubrica) || c.rubrica.length < 2 || c.rubrica.length > 6) return { ok: false, motivo: 'rúbrica inválida' }; }
  else if (c.tipo === 'terminos' || c.tipo === 'error') {
    const gs = grupos(c); if (gs.length < 1 || gs.length > 5 || gs.some(g => g.length > 5 || g.some(s => s.length < 2 || s.length > 60))) return { ok: false, motivo: 'términos inválidos' };
    const base = gs.filter(g => g.some(s => mat.includes(s))).length;
    if (base < Math.ceil(gs.length / (nivel >= 3 ? 2 : 1))) return { ok: false, motivo: 'los términos no salen del material (no se pueden comprobar)' };
    /* anti-loro: si la pregunta ya contiene los términos, repetirla bastaría para aprobar */
    if (gs.filter(g => !g.some(x => qn.includes(x))).length < Math.ceil(gs.length / 2)) return { ok: false, motivo: 'la respuesta ya está dentro de la pregunta' };
  }
  if (nivel >= 2 && c.tipo !== 'nosabe' && copiaLiteral(q, material)) return { ok: false, motivo: 'copia el material al pie de la letra' };
  return { ok: true };
}

/* ---------- Niveles: solo suben con evidencias ---------- */
/* eventos (en orden): { nivel: 1|2|3 (lo que midió), puntaje 0..1, etapa: 'inicial'|'refuerzo'|'24h'|'7d'|'30d', adelantado? } */
export function decidirNivel(eventos) {
  let nivel = 0, compOk = 0, pracOk = 0, ret7 = false, olvido = false;
  for (const ev of eventos || []) {
    const p = +ev.puntaje; if (!Number.isFinite(p)) continue;
    if (!esRepaso(ev.etapa)) {
      if (ev.nivel === 1 && p >= UMBRAL.conocido) { if (nivel < 1) nivel = 1; olvido = false; }
      else if (ev.nivel === 2 && nivel >= 1 && p >= UMBRAL.comprendido) { compOk++; if (compOk >= 2 && nivel < 2) nivel = 2; }
      else if (ev.nivel === 3 && nivel >= 2 && p >= UMBRAL.practica) pracOk++;
    } else if (p < UMBRAL.repaso) {
      const antes = nivel; nivel = Math.max(0, nivel - 1); olvido = true;
      if (antes === 3) { pracOk = 0; ret7 = false; } if (antes === 2) compOk = 0;
    } else {
      olvido = false;
      /* un repaso «adelantado» (pedido a mano) puede bajar el nivel pero NO cuenta como retención: el tiempo no pasó de verdad */
      if (!ev.adelantado && (ev.etapa === '7d' || ev.etapa === '30d')) ret7 = true;
    }
    if (nivel === 2 && pracOk >= 2 && ret7) nivel = 3;
  }
  return { nivel, nombre: NIVELES[nivel], compOk, pracOk, ret7, olvidado: olvido, dominadoPendiente: nivel === 2 && pracOk >= 2 && !ret7 };
}
export function siguienteNivel(nivelActual) { return nivelActual >= 3 ? 2 : nivelActual + 1; }

/* ---------- Puntuaciones separadas (0..100 o null si no hay evidencia) ---------- */
export function puntuaciones(lotes) {
  const med = xs => xs.length ? Math.round(100 * xs.reduce((a, x) => a + x, 0) / xs.length) : null;
  const ok = (lotes || []).filter(l => Number.isFinite(+l.puntaje));
  return {
    precision: med(ok.map(l => +l.puntaje)),
    comprension: med(ok.filter(l => l.nivel === 2 && !esRepaso(l.etapa)).map(l => +l.puntaje)),
    aplicacion: med(ok.filter(l => l.nivel === 3 && !esRepaso(l.etapa)).map(l => +l.puntaje)),
    retencion: med(ok.filter(l => esRepaso(l.etapa) && !l.adelantado).map(l => +l.puntaje)),
    intentos: (lotes || []).length, errores: (lotes || []).reduce((a, l) => a + (+l.fallos || 0), 0),
  };
}
export const confianzaDe = (estado, nivel) => +Math.min(0.95, (estado === 'verificado' ? 0.6 : 0.3) * (estado === 'disputa' ? 0.5 : 1) + nivel * 0.12).toFixed(2);

/* ---------- Calendario de repasos ---------- */
export function repasosPendientes(t0, hechos = []) { return ETAPAS.filter(e => !hechos.includes(e.id)).map(e => ({ etapa: e.id, vence: t0 + e.seg })); }

/* ---------- Puerta contra el estudio repetido ---------- */
export function jaccard(a, b) {
  const f = t => new Set(palabras(t).filter(x => x.length > 3)); const A = f(a), B = f(b); if (!A.size || !B.size) return 0;
  let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i);
}
const VACIAS = new Set(['de', 'la', 'el', 'los', 'las', 'con', 'en', 'un', 'una', 'del', 'y', 'para', 'por', 'al', 'su', 'que']);
/* ¿Es el mismo concepto por su nombre? «Función ReLU» y «Función de activación ReLU» sí; «ReLU» y «Leaky ReLU» no. */
export function nombresIguales(a, b) {
  const f = t => new Set(palabras(t).filter(x => x.length > 1 && !VACIAS.has(x))); const A = f(a), B = f(b); if (!A.size || !B.size) return false;
  let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i) >= 0.6;
}
/* sim: similitud con lo que ya tiene (por significado si hay vectores; si no, por palabras con umbrales más bajos).
   Si el nombre del concepto coincide, basta una similitud menor; si no coincide, se exige mucha más. existente: { nivel, vencido } o null */
export function decidirAccion(sim, existente, { vectores = true, mismoNombre = false } = {}) {
  const [rep, vari] = vectores ? (mismoNombre ? [0.85, 0.7] : [0.93, 0.86]) : (mismoNombre ? [0.5, 0.35] : [0.65, 0.5]);
  if (!existente || !(sim >= vari)) return { accion: 'nuevo' };
  const dominado = existente.nivel >= 2 && !existente.vencido;
  if (sim >= rep) return dominado ? { accion: 'saltar', razon: 'ya lo comprende y su repaso está al día' }
    : { accion: 'reforzar', razon: existente.nivel >= 2 ? 'su repaso venció' : 'todavía no lo comprende' };
  return { accion: 'variante', razon: 'es la misma idea explicada distinto' };
}
