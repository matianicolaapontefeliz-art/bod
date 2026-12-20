// Se ejecuta dentro de la página de Empanadas Real al abrir Bod en el escritorio.
// Deja solo el chat, con comandos de terminal (/ayuda, /nuevo, /app, /aprendido, /limpiar, /salir).
(() => {
  if (window.__bodTerminal) return;
  window.__bodTerminal = true;
  const html = document.documentElement;
  html.classList.add('bod-term', 'solo-bod');
  const APP = location.origin + location.pathname;

  // Siempre en la pantalla de Bod. Las otras secciones se abren en el navegador (la app completa).
  const alChat = () => {
    if (typeof UI === 'undefined' || typeof render !== 'function') return false;
    if (UI.vista !== 'bot') { UI.vista = 'bot'; render(); }
    return true;
  };
  const listo = setInterval(() => {
    if (!alChat()) return;
    clearInterval(listo);
    if (typeof ir === 'function' && !ir.__bod) {
      const irOriginal = ir;
      window.ir = function (v) { if (v === 'bot') return irOriginal(v); window.open(APP + '?vista=' + encodeURIComponent(v), '_blank'); };
      window.ir.__bod = true;
    }
  }, 200);
  setTimeout(() => clearInterval(listo), 30000);

  // Saltar la bienvenida animada: en la terminal se entra directo
  const sinIntro = setInterval(() => { const i = document.getElementById('intro'); if (i && !i.classList.contains('fuera')) i.click(); }, 150);
  setTimeout(() => clearInterval(sinIntro), 8000);

  // El cursor siempre en la línea de escribir (si no hay otra ventana abierta)
  const enfocar = () => {
    const t = document.getElementById('botTxt');
    if (!t || document.querySelector('dialog[open]') || document.activeElement === t) return;
    const sel = getSelection(); if (sel && String(sel).length) return; /* no quitar lo que se está copiando */
    t.focus({ preventScroll: true });
  };
  setInterval(enfocar, 600);
  addEventListener('focus', enfocar);

  // Comandos de terminal
  const decir = t => { if (typeof botDecir === 'function') { botDecir(t); if (typeof botPintar === 'function') botPintar(); } };
  const AYUDA = [
    'Comandos:',
    '  /ayuda       muestra esta lista',
    '  /nuevo       empieza un chat nuevo',
    '  /aprendido   lo que Bod ha aprendido',
    '  /app         abre la app completa en el navegador',
    '  /salir       cierra Bod',
    'Todo lo demás se lo dices a Bod normal: «vendí 10 de res a Juana», «¿cuánto gané hoy?».',
  ].join('\n');
  document.addEventListener('keydown', e => {
    const t = e.target;
    if (!t || t.id !== 'botTxt' || e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    const v = t.value.trim();
    if (!v.startsWith('/')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    t.value = ''; if (typeof BOT !== 'undefined') BOT.borrador = '';
    const c = v.slice(1).toLowerCase().split(/\s+/)[0];
    if (c === 'ayuda' || c === 'help' || c === '?') decir(AYUDA);
    else if (c === 'nuevo' || c === 'limpiar' || c === 'clear' || c === 'cls') { if (typeof BOT !== 'undefined') { BOT.msgs = []; BOT.flujo = null; BOT.cola = []; if (typeof botGuardar === 'function') botGuardar(); if (typeof render === 'function') render(); } }
    else if (c === 'app') window.open(APP, '_blank');
    else if (c === 'salir' || c === 'exit' || c === 'quit') window.close();
    else if (c === 'aprendido') {
      const ap = (typeof aprendido === 'function' ? aprendido() : []);
      decir(ap.length ? 'Lo que he aprendido (' + ap.length + '):\n' + ap.map((r, i) => '  ' + (i + 1) + '. ' + r).join('\n') : 'Todavía no he aprendido nada. Enséñame: «recuerda que las grandes son las de harina».');
    } else decir('No conozco el comando «' + v + '». Escribe /ayuda.');
  }, true);
})();
