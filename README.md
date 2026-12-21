<p align="center"><img src="iconos/bod-512.png" width="120" alt="XIOM.IA"></p>

# XIOM.IA

> XIOM.IA es el nuevo nombre de Bod (antes «Asistente Bod»). Por dentro conserva los nombres de siempre (Bod.exe, la carpeta «Proyectos de Bod», el servidor `asistente-bod` y el repositorio) para no romper nada.

**XIOM.IA** es una inteligencia artificial que **aprende constantemente**.
Su propósito: aprender a **desarrollar software y a crear**, hasta llegar a ser muy inteligente y saber de todo.

Es un programa de escritorio para Windows con un chat estilo terminal: fondo negro, letra de consola y nada más.

```
> aprende que en JavaScript un objeto const sí se puede modificar por dentro
✓ Aprendido y guardado (#12)
> ¿qué es una closure?
bod> Una closure es una función que recuerda las variables del lugar donde se creó…
     qwen3.8-27b · usé 2 recuerdo(s)
```

## Cómo aprende

El «cerebro» es un modelo de IA (gratis, de Cloudflare). Ese modelo no cambia solo; lo que crece es **la memoria de XIOM.IA**, que es suya y no tiene límite:

1. **Lo que le enseñas**: `/aprende …`, «aprende que…», «recuerda que…».
2. **Lo que aprende conversando**: cada tanto (y al empezar un chat nuevo o al salir) repasa la conversación y guarda lo importante: decisiones, soluciones que funcionaron, conceptos.
3. **Lo que lee**: archivos y carpetas de tu computadora (`/leer`, `/leer carpeta`) y páginas web (`/leer https://…`).

Antes de cada respuesta busca en su memoria lo que tiene que ver con la pregunta y lo usa.
Además guarda todas las conversaciones: con suficientes, se puede **entrenar un modelo** con ellas (`/exportar` las baja en formato JSONL).

## Crea cosas y decide solo

- **Carpeta propia**: cuando le pides crear algo, XIOM.IA guarda los archivos él solo en `Documentos\Proyectos de Bod` y te abre la página nueva.
  Solo puede escribir **dentro de esa carpeta** y nunca programas (`.exe`, `.bat`, `.ps1`…). No ejecuta nada.
- **Modo autónomo**: `/crea <idea>` y XIOM.IA decide el plan, el diseño y los archivos, y trabaja solo hasta 5 pasos (Esc lo para).
- **Estudia solo**: cada día a las 3:00 a. m. (hora de RD) escribe su diario, se pone metas y estudia un tema que él elige
  (documentación de MDN o Wikipedia). Al abrir XIOM.IA te cuenta lo que estudió.
- **No es consciente**: tiene iniciativa, metas y diario, pero es un programa. Se le pidió que sea honesto con eso.

## Tres mentes, imágenes y animaciones

- **Reparto del trabajo**: DeepSeek programa y crea (secreto `DEEPSEEK_CLAVE`, de pago y muy barato), Gemini conversa y explica
  (`GEMINI_CLAVE`, gratis) y Cloudflare (gratis) ayuda si alguna falla. `/mente` muestra cuáles están conectadas y deja elegir una.
- **Imágenes** con FLUX de Cloudflare (gratis, gasta la cuota diaria): `/imagen`, `/logo`, `/foto`, `/comercial`. En la laptop se
  guardan en `Proyectos de Bod/imagenes`.
- **Animaciones 3D y comerciales**: con código (Three.js, CSS, SVG) en un `.html`. Para video: grabar la pantalla con Win+Alt+R.

## Bots e ideas de Hermes Agent

- **Bots** (como los GPTs): asistentes con su nombre y sus instrucciones. `/bot crear profe: Eres…`, `/bot profe`, `/bot salir`, `/bots`.
- Ideas tomadas de [Hermes Agent](https://github.com/NousResearch/hermes-agent) (Nous Research, MIT), hechas a la manera de XIOM.IA:
  - después de un trabajo con varias rondas de acciones, XIOM.IA guarda el procedimiento como **habilidad** (o mejora la que usó);
  - **tareas programadas** cada día a una hora (`/tarea 8 …`), que corre el servidor cada hora aunque XIOM.IA esté cerrado;
  - **buscar en conversaciones viejas** (`/historial`), **`/otra`** y **`/deshacer`**.

## Teléfono y laptop unidos, y se actualiza solo

- La conversación es la misma en todos los aparatos: el servidor recuerda cuál es la conversación actual (`/sincronizar`) y cada aparato trae lo nuevo al abrirse, al volver a la app y cada 15 segundos.
- Actualización automática: cada aparato compara su versión con la del servidor (`GET /`). El teléfono se recarga; el programa de la laptop baja `chat.html`, `version.json` y `qrcode.js` de `/escritorio/` (lo revisa antes de cambiar nada) y se recarga. Los cambios del programa en C# (Bod.exe) todavía necesitan `construir.ps1`.

## Mentes en la laptop: Google Antigravity y Hermes Agent

Solo en el programa de la laptop. XIOM.IA arma lo que sabe (memorias, conversación) y se lo pregunta a:
- **Google Antigravity** (`agy -p … --mode plan`, sesión con tu cuenta de Google): no puede cambiar archivos ni ejecutar comandos.
- **Hermes Agent** (`hermes -t web -z …`, con la clave gratis de Gemini): solo herramientas de internet.

`/mente antigravity` o `/mente hermes` para que piensen primero. Si las mentes de internet fallan, XIOM.IA les pregunta solo. XIOM.IA también puede consultarlos con un bloque `agente:antigravity` o `agente:hermes`.

## En el teléfono

En iPhone: escanea el QR de `/telefono`, en Safari toca Compartir → «Agregar a pantalla de inicio», abre el ícono y escribe el código de 8 letras.


XIOM.IA también se instala en el teléfono como una app (Android y iPhone):

1. En la computadora, en XIOM.IA, escribe `/telefono`: sale un **código QR** y un enlace.
2. Escanéalo con la cámara del teléfono (o mándate el enlace por WhatsApp). Sirve **una sola vez** y vence en 10 minutos.
3. Android: «Instalar app». iPhone (Safari): Compartir → «Agregar a pantalla de inicio».

La app vive en `https://asistente-bod.<tu-cuenta>.workers.dev/app/` (la arma `servidor/preparar.mjs` con el mismo `chat.html`).
Cada teléfono recibe su **propia llave** (la clave maestra nunca sale de la computadora); `/dispositivos` los muestra y `/dispositivos quitar <n>` desconecta uno.

## Habilidades (skills)

Guías de programación que XIOM.IA usa cuando el tema lo pide (las elige solo; debajo de la respuesta dice cuál usó):

| Habilidad | Para qué |
|---|---|
| `frontend-design` | páginas y apps web con buen diseño |
| `web-artifacts-builder` | apps web grandes con React, Tailwind y shadcn/ui |
| `mcp-builder` | crear conectores MCP |
| `skill-creator` | crear habilidades nuevas: si XIOM.IA escribe `habilidades/<nombre>/SKILL.md` en su carpeta, se instala sola |
| `espanol` | gramática, ortografía y redacción del español (propia de XIOM.IA; se instala con `POST /habilidades`) |

Las cuatro primeras son las skills oficiales y gratuitas de Anthropic ([anthropics/skills](https://github.com/anthropics/skills)), con licencia Apache 2.0 (ver `LICENSE.txt` en cada carpeta de `habilidades/`).

## Comandos

| Comando | Qué hace |
|---|---|
| `/crea <idea>` | trabaja solo: decide el plan y crea los archivos por pasos |
| `/proyectos` | abre la carpeta «Proyectos de Bod» |
| `/habilidades` · `/habilidad <nombre\|auto\|ninguna>` | ver las skills · usar una siempre |
| `/estudia` · `/diario` | estudiar algo ahora · ver su diario y sus metas |
| `/aprende <algo>` | le enseñas algo y lo guarda para siempre |
| `/leer` · `/leer carpeta` · `/leer <url>` | lee archivos, un proyecto completo o una página web |
| `/memoria [tema]` | lo que sabe (todo, o sobre un tema) |
| `/olvida <número>` | olvida un recuerdo |
| `/repasa` | guarda ya lo importante de la conversación |
| `/nuevo` | chat nuevo (antes guarda lo importante) |
| `/estado` | cuánto sabe y cuánto han hablado hoy |
| `/version` | número de versión y qué cambió en cada actualización |
| `/exportar` | baja las conversaciones para entrenar |
| `/limpiar` · `/salir` | limpia la pantalla · cierra XIOM.IA |

Teclas: `Enter` envía, `Shift+Enter` nueva línea, `Esc` para de responder, `↑` repite lo último que escribiste.

## Partes

| Carpeta / archivo | Para qué |
|---|---|
| `chat.html` | el chat estilo terminal |
| `Bod.cs` | el programa de Windows (una ventana con el motor de Edge, WebView2) |
| `servidor/worker.js` | el servidor en Cloudflare: cerebro, memoria y aprendizaje |
| `servidor/wrangler.toml` | la configuración del servidor (modelos de IA, base de datos D1) |
| `movil/` | la app para teléfono: manifiesto, íconos y modo sin conexión |
| `vendor/qrcode.js` | genera el código QR (MIT, Kazuhiko Arase) |
| `construir.ps1` | arma `Bod.exe` y lo instala con acceso directo en el escritorio |
| `habilidades/` | las skills de programación (oficiales de Anthropic) |
| `iconos/` | el logo de XIOM.IA en blanco y negro (`bod.svg`, `bod-negro.svg` para fondos blancos) |

## Instalar

1. **Servidor** (una vez), con una cuenta de Cloudflare:
   ```powershell
   cd servidor
   npx wrangler d1 create asistente-bod      # pon el database_id en wrangler.toml
   npx wrangler deploy
   npx wrangler secret put CLAVE_BOD         # inventa una clave larga
   ```
2. **Configuración**: crea `%LOCALAPPDATA%\Bod\config.json` con la dirección del servidor y la misma clave:
   ```json
   { "servidor": "https://asistente-bod.TU-CUENTA.workers.dev", "clave": "TU-CLAVE" }
   ```
   (Nunca subas este archivo a GitHub.)
3. **Programa**: en PowerShell, `powershell -ExecutionPolicy Bypass -File construir.ps1`.
   Usa el compilador de C# y el motor de Edge que ya trae Windows 10/11; solo descarga una vez las piezas de WebView2 (unos 10 MB).

## Versiones

Cada actualización tiene su número en `version.json` (ahí también está la lista de cambios) y una etiqueta en git (`v2.2`, `v2.1`…).
En XIOM.IA: `/version`. Al subir una actualización: cambia el número en `version.json`, agrega lo nuevo, corre `construir.ps1` y `npx wrangler deploy`.

## Límites

- La IA gratis de Cloudflare da 10,000 «neuronas» al día para toda la cuenta (unas decenas de conversaciones). Cuando se acaba, XIOM.IA lo dice y vuelve a medianoche (hora universal). Mientras tanto puede seguir aprendiendo (`/aprende`, `/leer`).
- La búsqueda en la memoria es por palabras. Más adelante se puede pasar a búsqueda por significado (embeddings + Vectorize).
