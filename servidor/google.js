/* Asistente Bod: conexión con la cuenta de Google de Matías (Gmail, Calendar, Drive, YouTube)
   y sitios sin cuenta (clima y noticias).

   Seguridad:
   - Matías inicia sesión en la página de Google: Bod nunca ve su contraseña.
   - Gmail: Bod lee y deja BORRADORES. Este código nunca envía correos (no existe ninguna llamada a "send").
   - El permiso guardado (refresh token) va cifrado en la base de datos con la clave secreta del servidor.
   - Se puede desconectar con /google desconectar (y también desde myaccount.google.com → Seguridad). */

const ALCANCES = [
  'openid', 'email',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/notebook',
];
const ZONA = 'America/Santo_Domingo';
const seg = () => Math.floor(Date.now() / 1000);
const recorta = (t, n) => { t = String(t ?? ''); return t.length > n ? t.slice(0, n) + '…' : t; };

/* ---------- Guardar el permiso cifrado (AES-GCM con una llave sacada de CLAVE_BOD) ---------- */
async function llave(env) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((env.CLAVE_BOD || '') + ':google'));
  return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
const aB64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function cifrar(env, texto) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await llave(env), new TextEncoder().encode(texto));
  return aB64(iv) + '.' + aB64(c);
}
async function descifrar(env, t) {
  const [iv, c] = String(t).split('.');
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(iv) }, await llave(env), deB64(c)));
}
const leerAjuste = async (env, k) => { const f = await env.DB.prepare('SELECT valor FROM ajustes WHERE clave = ?1').bind(k).first(); return f ? f.valor : ''; };
const ponerAjuste = (env, k, v) => env.DB.prepare('INSERT INTO ajustes (clave, valor) VALUES (?1, ?2) ON CONFLICT(clave) DO UPDATE SET valor = ?2').bind(k, v).run();
const quitarAjuste = (env, k) => env.DB.prepare('DELETE FROM ajustes WHERE clave = ?1').bind(k).run();

function vuelta(origen) { return origen + '/google/vuelta'; }
function hayApp(env) { return !!(env.GOOGLE_ID && env.GOOGLE_SECRETO); }

/* ---------- Iniciar sesión ---------- */
export async function googleConectar(env, origen) {
  if (!hayApp(env)) throw new Error('Todavía no está creada la app de Google de Bod (faltan GOOGLE_ID y GOOGLE_SECRETO en el servidor).');
  const estado = aB64(crypto.getRandomValues(new Uint8Array(24))).replace(/[+/=]/g, '');
  await ponerAjuste(env, 'google_estado', estado + ':' + (seg() + 600));
  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  u.search = new URLSearchParams({ client_id: env.GOOGLE_ID, redirect_uri: vuelta(origen), response_type: 'code', scope: ALCANCES.join(' '), access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state: estado }).toString();
  return u.toString();
}

/* Google regresa aquí después de que Matías inicia sesión (esta página no lleva la clave de Bod: la protege el "state" de un solo uso) */
export async function googleVuelta(url, env) {
  const pagina = (titulo, texto, bien) => new Response(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Asistente Bod · Google</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0c0c0c;color:#e6e6e6;font:17px/1.5 system-ui,sans-serif;padding:24px}main{max-width:440px}h1{font-size:26px;margin:0 0 10px;color:${bien ? '#7fbf7f' : '#e06c6c'}}p{color:#aaa}</style></head>
<body><main><h1>${titulo}</h1><p>${texto}</p></main></body></html>`, { status: bien ? 200 : 400, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if (url.searchParams.get('error')) return pagina('No se conectó', 'Google dijo: ' + esc(url.searchParams.get('error')) + '. Puedes intentarlo otra vez con /google conectar.', false);
  const guardado = await leerAjuste(env, 'google_estado'); const [est, vence] = guardado.split(':');
  await quitarAjuste(env, 'google_estado');
  if (!est || est !== url.searchParams.get('state') || seg() > +vence) return pagina('Enlace vencido', 'Este enlace ya se usó o pasaron más de 10 minutos. En Bod escribe /google conectar otra vez.', false);
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code: url.searchParams.get('code') || '', client_id: env.GOOGLE_ID, client_secret: env.GOOGLE_SECRETO, redirect_uri: vuelta(url.origin), grant_type: 'authorization_code' }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.refresh_token) return pagina('No se conectó', 'Google no me dio el permiso (' + esc(j.error_description || j.error || r.status) + '). Intenta otra vez con /google conectar.', false);
  let correo = '';
  try { correo = JSON.parse(atob(j.id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''; } catch (e) {}
  await env.DB.batch([
    env.DB.prepare("INSERT INTO ajustes (clave, valor) VALUES ('google_permiso', ?1) ON CONFLICT(clave) DO UPDATE SET valor = ?1").bind(await cifrar(env, j.refresh_token)),
    env.DB.prepare("INSERT INTO ajustes (clave, valor) VALUES ('google_correo', ?1) ON CONFLICT(clave) DO UPDATE SET valor = ?1").bind(correo),
    env.DB.prepare("INSERT INTO ajustes (clave, valor) VALUES ('google_alcances', ?1) ON CONFLICT(clave) DO UPDATE SET valor = ?1").bind(j.scope || ''),
    env.DB.prepare("DELETE FROM ajustes WHERE clave = 'google_token'")]);
  return pagina('¡Listo! Bod está conectado a Google', 'Cuenta: <b>' + esc(correo) + '</b>. Ya puedes cerrar esta pestaña y volver a Bod. Bod puede leer tu correo y dejarte borradores (nunca envía nada), ver y crear eventos en tu calendario, buscar en tu Drive y en YouTube.', true);
}

export async function googleEstado(env) {
  const correo = await leerAjuste(env, 'google_correo'), permiso = await leerAjuste(env, 'google_permiso');
  return { app: hayApp(env), conectado: !!permiso, correo, alcances: (await leerAjuste(env, 'google_alcances')).split(' ').filter(Boolean) };
}

export async function googleDesconectar(env) {
  const p = await leerAjuste(env, 'google_permiso');
  if (p) { try { await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: await descifrar(env, p) }) }); } catch (e) {} }
  await env.DB.prepare("DELETE FROM ajustes WHERE clave IN ('google_permiso', 'google_correo', 'google_alcances', 'google_token', 'google_estado')").run();
  return { ok: true };
}

/* ---------- Llave de acceso (dura 1 hora; se renueva sola) ---------- */
async function acceso(env) {
  const g = await leerAjuste(env, 'google_token');
  if (g) { try { const t = JSON.parse(await descifrar(env, g)); if (t.vence > seg() + 60) return t.token; } catch (e) {} }
  const p = await leerAjuste(env, 'google_permiso');
  if (!p) throw new Error('Bod todavía no está conectado a tu cuenta de Google. Escribe /google conectar.');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env.GOOGLE_ID, client_secret: env.GOOGLE_SECRETO, refresh_token: await descifrar(env, p), grant_type: 'refresh_token' }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (j.error === 'invalid_grant') { await env.DB.prepare("DELETE FROM ajustes WHERE clave IN ('google_permiso', 'google_token')").run(); throw new Error('Google canceló el permiso (pasa si lo quitas en tu cuenta o si la app de Google sigue en modo «prueba» después de 7 días). Escribe /google conectar otra vez.'); }
    throw new Error('Google no me dio acceso (' + (j.error_description || j.error || r.status) + ').');
  }
  await ponerAjuste(env, 'google_token', await cifrar(env, JSON.stringify({ token: j.access_token, vence: seg() + (j.expires_in || 3600) })));
  return j.access_token;
}
async function gapi(env, url, opciones = {}) {
  const r = await fetch(url, { ...opciones, headers: { Authorization: 'Bearer ' + await acceso(env), ...(opciones.body ? { 'Content-Type': 'application/json' } : {}), ...(opciones.headers || {}) } });
  if (r.status === 204) return {};
  const tipo = r.headers.get('content-type') || '';
  const j = /json/.test(tipo) ? await r.json().catch(() => ({})) : { texto: await r.text() };
  if (!r.ok) {
    const m = (j.error && (j.error.message || j.error)) || r.status;
    if (r.status === 403 && /insufficient|scope/i.test(String(m))) throw new Error('A Bod le falta ese permiso en tu cuenta de Google. Escribe /google conectar y marca todas las casillas.');
    if (r.status === 404 && /notebook\.googleapis/.test(url) && /account not found/i.test(String(m))) throw new Error('Tu cuenta todavía no usa NotebookLM: entra una vez a https://notebook.google.com con tu cuenta de Google y vuelve a intentarlo.');
    if (r.status === 403 && /WORKSPACE_ACCOUNT/i.test(JSON.stringify(j))) throw new Error('NotebookLM solo deja conectar cuentas personales de Google (no de empresa) por ahora.');
    if (r.status === 403 && /has not been used|disabled/i.test(String(m))) throw new Error('Falta activar esa API en tu proyecto de Google Cloud: ' + recorta(m, 300));
    throw new Error('Google respondió: ' + recorta(m, 300));
  }
  return j;
}

/* ---------- Gmail: leer y borradores (NUNCA enviar) ---------- */
const cab = (m, n) => ((m.payload && m.payload.headers) || []).find(x => x.name.toLowerCase() === n.toLowerCase())?.value || '';
function textoDeCorreo(p) {
  const dec = d => { try { return new TextDecoder().decode(Uint8Array.from(atob(d.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); } catch (e) { return ''; } };
  let plano = '', html = '';
  (function recorrer(x) {
    if (!x) return;
    if (x.mimeType === 'text/plain' && x.body && x.body.data && !plano) plano = dec(x.body.data);
    else if (x.mimeType === 'text/html' && x.body && x.body.data && !html) html = dec(x.body.data);
    (x.parts || []).forEach(recorrer);
  })(p);
  if (plano) return plano;
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();
}
async function correoBuscar(env, q) {
  const l = await gapi(env, 'https://gmail.googleapis.com/gmail/v1/users/me/messages?' + new URLSearchParams({ q: q || 'in:inbox', maxResults: '10' }));
  const ids = (l.messages || []).map(m => m.id);
  const ms = await Promise.all(ids.map(id => gapi(env, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/' + id + '?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date')));
  return { correos: ms.map(m => ({ id: m.id, de: cab(m, 'From'), asunto: cab(m, 'Subject'), fecha: cab(m, 'Date'), resumen: recorta(m.snippet || '', 200), sinLeer: (m.labelIds || []).includes('UNREAD') })) };
}
async function correoLeer(env, id) {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(id || '')) throw new Error('Ese número de correo no es válido.');
  const m = await gapi(env, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/' + id + '?format=full');
  return { id, de: cab(m, 'From'), para: cab(m, 'To'), asunto: cab(m, 'Subject'), fecha: cab(m, 'Date'), texto: recorta(textoDeCorreo(m.payload), 12000) };
}
async function correoBorrador(env, { para, asunto, cuerpo, responderA }) {
  const limpiar = s => String(s || '').replace(/[\r\n]+/g, ' ').trim();
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  let hilo = '', extra = '';
  if (responderA) {
    const o = await gapi(env, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/' + responderA + '?format=metadata&metadataHeaders=Message-ID&metadataHeaders=Subject&metadataHeaders=From');
    hilo = o.threadId; const mid = cab(o, 'Message-ID');
    if (mid) extra = 'In-Reply-To: ' + mid + '\r\nReferences: ' + mid + '\r\n';
    if (!para) para = cab(o, 'From');
    if (!asunto) asunto = /^re:/i.test(cab(o, 'Subject')) ? cab(o, 'Subject') : 'Re: ' + cab(o, 'Subject');
  }
  const mime = (para ? 'To: ' + limpiar(para) + '\r\n' : '') + 'Subject: =?UTF-8?B?' + b64(limpiar(asunto)) + '?=\r\n' + extra + 'MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n' + b64(String(cuerpo || '')).replace(/.{76}/g, '$&\r\n');
  const raw = btoa(unescape(encodeURIComponent(mime))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  /* Ojo: mime ya está en ASCII (el texto va en base64), así que esto solo lo pasa a base64url */
  const d = await gapi(env, 'https://gmail.googleapis.com/gmail/v1/users/me/drafts', { method: 'POST', body: JSON.stringify({ message: { raw, ...(hilo ? { threadId: hilo } : {}) } }) });
  return { ok: true, borrador: d.id, aviso: 'Quedó como BORRADOR en tu Gmail (no se envió). Ábrelo en Gmail → Borradores para revisarlo y enviarlo tú.' };
}

/* ---------- Calendar ---------- */
async function calendarioVer(env, dias) {
  dias = Math.min(60, Math.max(1, +dias || 7));
  const desde = new Date(), hasta = new Date(Date.now() + dias * 86400000);
  const j = await gapi(env, 'https://www.googleapis.com/calendar/v3/calendars/primary/events?' + new URLSearchParams({ timeMin: desde.toISOString(), timeMax: hasta.toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '50', timeZone: ZONA }));
  return { eventos: (j.items || []).map(e => ({ id: e.id, titulo: e.summary || '(sin título)', inicio: e.start && (e.start.dateTime || e.start.date), fin: e.end && (e.end.dateTime || e.end.date), lugar: e.location || '', descripcion: recorta(e.description || '', 300) })) };
}
async function calendarioCrear(env, { titulo, inicio, fin, descripcion, lugar }) {
  const fecha = s => String(s || '').trim();
  inicio = fecha(inicio); fin = fecha(fin);
  if (!titulo || !inicio) throw new Error('Para crear un evento hace falta título y fecha (ej. 2026-12-21 15:00).');
  const diaEntero = /^\d{4}-\d{2}-\d{2}$/.test(inicio);
  const iso = s => s.replace(' ', 'T') + (/T\d{2}:\d{2}$/.test(s.replace(' ', 'T')) ? ':00' : '');
  let cuerpo;
  if (diaEntero) {
    const sig = new Date(Date.parse(inicio + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
    cuerpo = { start: { date: inicio }, end: { date: /^\d{4}-\d{2}-\d{2}$/.test(fin) ? fin : sig } };
  } else {
    if (!/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(inicio)) throw new Error('La fecha debe ser así: 2026-12-21 15:00');
    let f = fin;
    if (/^\d{2}:\d{2}$/.test(f)) f = inicio.slice(0, 10) + ' ' + f;
    if (!/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(f)) { const [d, h] = inicio.replace('T', ' ').split(' '); const [hh, mm] = h.split(':').map(Number); const t = hh * 60 + mm + 60; f = t >= 1440 ? inicio : d + ' ' + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
    cuerpo = { start: { dateTime: iso(inicio), timeZone: ZONA }, end: { dateTime: iso(f), timeZone: ZONA } };
  }
  const e = await gapi(env, 'https://www.googleapis.com/calendar/v3/calendars/primary/events', { method: 'POST', body: JSON.stringify({ summary: String(titulo).slice(0, 300), description: String(descripcion || '').slice(0, 5000), location: String(lugar || '').slice(0, 300), ...cuerpo }) });
  return { ok: true, id: e.id, enlace: e.htmlLink, titulo: e.summary, inicio: e.start && (e.start.dateTime || e.start.date) };
}

/* ---------- Drive (solo leer) ---------- */
async function driveBuscar(env, q) {
  const limpio = String(q || '').replace(/['\\]/g, ' ').trim();
  const consulta = (limpio ? "(name contains '" + limpio + "' or fullText contains '" + limpio + "') and " : '') + 'trashed = false';
  const j = await gapi(env, 'https://www.googleapis.com/drive/v3/files?' + new URLSearchParams({ q: consulta, pageSize: '15', orderBy: limpio ? '' : 'modifiedTime desc', fields: 'files(id,name,mimeType,modifiedTime,webViewLink,size)' }).toString().replace(/&orderBy=(&|$)/, '$1'));
  return { archivos: (j.files || []).map(f => ({ id: f.id, nombre: f.name, tipo: f.mimeType.replace('application/vnd.google-apps.', 'google-'), cambiado: f.modifiedTime, enlace: f.webViewLink })) };
}
async function driveLeer(env, id) {
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(id || '')) throw new Error('Ese número de archivo de Drive no es válido.');
  const f = await gapi(env, 'https://www.googleapis.com/drive/v3/files/' + id + '?fields=id,name,mimeType,size,webViewLink');
  const exportar = { 'application/vnd.google-apps.document': 'text/plain', 'application/vnd.google-apps.spreadsheet': 'text/csv', 'application/vnd.google-apps.presentation': 'text/plain' }[f.mimeType];
  let t;
  if (exportar) t = (await gapi(env, 'https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=' + encodeURIComponent(exportar))).texto;
  else if (/^text\/|json|xml|csv|javascript|markdown/.test(f.mimeType)) { if (+f.size > 2000000) throw new Error('Ese archivo es muy grande para leerlo.'); t = (await gapi(env, 'https://www.googleapis.com/drive/v3/files/' + id + '?alt=media')).texto; }
  else throw new Error('No sé leer ese tipo de archivo (' + f.mimeType + '). Puedo leer documentos, hojas, presentaciones y archivos de texto.');
  return { nombre: f.name, enlace: f.webViewLink, texto: recorta(t, 20000) };
}

/* ---------- NotebookLM (Gemini Notebook API, oficial y gratis en la vista previa): crear cuadernos y agregarles fuentes ----------
   La API todavía no responde preguntas ni hace audios: eso lo hace Matías en notebook.google.com, o Bod con su habilidad cuaderno-de-fuentes. */
const NB = 'https://notebook.googleapis.com/v1/';
const idCuaderno = id => { id = String(id || '').trim().replace(/^.*notebooks\//, '').replace(/\/.*$/, ''); if (!/^[A-Za-z0-9_-]{1,120}$/.test(id)) throw new Error('Ese número de cuaderno no es válido. Pide la lista con cuaderno:lista.'); return id; };
const nbCuaderno = n => ({ id: String(n.name || '').replace('notebooks/', ''), titulo: n.displayName || '(sin título)', creado: n.createTime || '' });
const nbFuente = f => ({ id: String(f.name || '').replace(/^.*sources\//, ''), titulo: f.displayName || f.originalUrl || '(sin título)', estado: { PROCESSING: 'procesando', ACTIVE: 'lista', FAILED: 'falló', DELETING: 'borrándose' }[f.state] || f.state || '', enlace: f.originalUrl || '', error: f.error ? f.error.message || '' : '' });
async function cuadernoLista(env) {
  const j = await gapi(env, NB + 'notebooks?pageSize=100');
  return { cuadernos: (j.notebooks || []).map(nbCuaderno), abrir: 'https://notebook.google.com' };
}
async function cuadernoCrear(env, titulo) {
  titulo = recorta(String(titulo || '').trim() || 'Cuaderno de Bod', 480);
  return { cuaderno: nbCuaderno(await gapi(env, NB + 'notebooks', { method: 'POST', body: JSON.stringify({ displayName: titulo }) })), abrir: 'https://notebook.google.com' };
}
async function cuadernoAgregar(env, { id, fuente, titulo, texto }) {
  id = idCuaderno(id); fuente = String(fuente || '').trim(); texto = String(texto || '');
  let cuerpo;
  if (/^https:\/\/\S+$/i.test(fuente)) {
    if (/(^|\.)(drive|docs)\.google\.com\//i.test(fuente)) throw new Error('NotebookLM todavía no acepta enlaces de Google Drive por la API. Lee el documento con drive:leer y agrégalo como texto.');
    cuerpo = { webContent: { url: fuente } }; if (titulo) cuerpo.displayName = recorta(titulo, 480);
  } else {
    if (!texto.trim()) throw new Error('Falta la fuente: un enlace https:// o el texto debajo de la primera línea.');
    if (new TextEncoder().encode(texto).length > 1000000) throw new Error('Ese texto pasa de 1 MB, el máximo de NotebookLM para una fuente de texto.');
    cuerpo = { displayName: recorta(fuente || titulo || 'Texto de Bod', 480), textContent: { content: texto }, mimeType: /^#|\n#{1,3} /.test(texto) ? 'text/markdown' : 'text/plain' };
  }
  const f = await gapi(env, NB + 'notebooks/' + id + '/sources', { method: 'POST', body: JSON.stringify(cuerpo) });
  return { fuente: nbFuente(f), cuaderno: id, abrir: 'https://notebook.google.com' };
}
async function cuadernoFuentes(env, id) {
  id = idCuaderno(id);
  const [c, j] = await Promise.all([gapi(env, NB + 'notebooks/' + id), gapi(env, NB + 'notebooks/' + id + '/sources?pageSize=100')]);
  return { cuaderno: nbCuaderno(c), fuentes: (j.sources || []).map(nbFuente), abrir: 'https://notebook.google.com' };
}

/* ---------- YouTube ---------- */
async function youtubeBuscar(env, q) {
  const j = await gapi(env, 'https://www.googleapis.com/youtube/v3/search?' + new URLSearchParams({ part: 'snippet', q: q || '', type: 'video', maxResults: '8', relevanceLanguage: 'es', safeSearch: 'moderate' }));
  return { videos: (j.items || []).map(v => ({ titulo: v.snippet.title, canal: v.snippet.channelTitle, fecha: v.snippet.publishedAt, descripcion: recorta(v.snippet.description, 300), enlace: 'https://www.youtube.com/watch?v=' + v.id.videoId })) };
}

/* ---------- Sin cuenta: clima (Open-Meteo) y noticias (Google Noticias) ---------- */
const CLIMA = { 0: 'despejado', 1: 'casi despejado', 2: 'parcialmente nublado', 3: 'nublado', 45: 'niebla', 48: 'niebla', 51: 'llovizna', 53: 'llovizna', 55: 'llovizna fuerte', 61: 'lluvia ligera', 63: 'lluvia', 65: 'lluvia fuerte', 80: 'aguaceros', 81: 'aguaceros', 82: 'aguaceros fuertes', 95: 'tormenta', 96: 'tormenta con granizo', 99: 'tormenta con granizo' };
export async function clima(ciudad) {
  ciudad = String(ciudad || 'Santo Domingo').trim() || 'Santo Domingo';
  const g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?' + new URLSearchParams({ name: ciudad, count: '1', language: 'es' }))).json();
  const l = g.results && g.results[0]; if (!l) throw new Error('No encontré la ciudad «' + ciudad + '».');
  const c = await (await fetch('https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({ latitude: l.latitude, longitude: l.longitude, current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m', daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max', timezone: 'auto', forecast_days: '4' }))).json();
  return { lugar: l.name + (l.admin1 ? ', ' + l.admin1 : '') + ', ' + (l.country || ''), ahora: { temp: c.current.temperature_2m, sensacion: c.current.apparent_temperature, humedad: c.current.relative_humidity_2m, viento: c.current.wind_speed_10m, cielo: CLIMA[c.current.weather_code] || 'código ' + c.current.weather_code },
    dias: c.daily.time.map((d, i) => ({ dia: d, cielo: CLIMA[c.daily.weather_code[i]] || '', max: c.daily.temperature_2m_max[i], min: c.daily.temperature_2m_min[i], lluvia: c.daily.precipitation_probability_max[i] })) };
}
export async function noticias(tema) {
  /* Bing Noticias (RSS, gratis y sin cuenta). Google Noticias dejó de responder a programas. */
  tema = String(tema || '').trim();
  const u = 'https://www.bing.com/news/search?' + new URLSearchParams({ q: tema || 'República Dominicana', format: 'rss', setlang: 'es', cc: 'DO' });
  const x = await (await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AsistenteBod)' } })).text();
  const ent = t => t.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
  const dentro = (b, t) => { const m = b.match(new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>')); return m ? ent(m[1]) : ''; };
  const real = l => { try { const v = new URL(l).searchParams.get('url'); return v || l; } catch (e) { return l; } };
  return { tema: tema || 'República Dominicana', noticias: [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 10).map(m => ({ titulo: dentro(m[1], 'title'), fuente: dentro(m[1], 'News:Source'), fecha: dentro(m[1], 'pubDate'), resumen: dentro(m[1], 'description').slice(0, 240), enlace: real(dentro(m[1], 'link')) })) };
}

/* ---------- Una sola puerta para las acciones de Bod ---------- */
export async function googleAccion(env, servicio, accion, b) {
  const k = servicio + '/' + accion;
  if (k === 'correo/buscar') return correoBuscar(env, String(b.q || ''));
  if (k === 'correo/leer') return correoLeer(env, String(b.id || '').trim());
  if (k === 'correo/borrador') return correoBorrador(env, { para: b.para, asunto: b.asunto, cuerpo: b.cuerpo, responderA: String(b.responderA || '').trim() });
  if (k === 'calendario/ver') return calendarioVer(env, b.dias);
  if (k === 'calendario/crear') return calendarioCrear(env, b);
  if (k === 'drive/buscar') return driveBuscar(env, b.q);
  if (k === 'drive/leer') return driveLeer(env, String(b.id || '').trim());
  if (k === 'youtube/buscar') return youtubeBuscar(env, String(b.q || ''));
  if (k === 'cuaderno/lista') return cuadernoLista(env);
  if (k === 'cuaderno/crear') return cuadernoCrear(env, b.titulo);
  if (k === 'cuaderno/agregar') return cuadernoAgregar(env, b);
  if (k === 'cuaderno/fuentes') return cuadernoFuentes(env, b.id);
  throw new Error('No conozco esa acción de Google: ' + k);
}
