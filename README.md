<p align="center"><img src="iconos/bod-512.png" width="120" alt="Asistente Bod"></p>

# Asistente Bod

**Asistente Bod** es una inteligencia artificial que **aprende constantemente**.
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

El «cerebro» es un modelo de IA (gratis, de Cloudflare). Ese modelo no cambia solo; lo que crece es **la memoria de Bod**, que es suya y no tiene límite:

1. **Lo que le enseñas**: `/aprende …`, «aprende que…», «recuerda que…».
2. **Lo que aprende conversando**: cada tanto (y al empezar un chat nuevo o al salir) repasa la conversación y guarda lo importante: decisiones, soluciones que funcionaron, conceptos.
3. **Lo que lee**: archivos y carpetas de tu computadora (`/leer`, `/leer carpeta`) y páginas web (`/leer https://…`).

Antes de cada respuesta busca en su memoria lo que tiene que ver con la pregunta y lo usa.
Además guarda todas las conversaciones: con suficientes, se puede **entrenar un modelo** con ellas (`/exportar` las baja en formato JSONL).

## Comandos

| Comando | Qué hace |
|---|---|
| `/aprende <algo>` | le enseñas algo y lo guarda para siempre |
| `/leer` · `/leer carpeta` · `/leer <url>` | lee archivos, un proyecto completo o una página web |
| `/memoria [tema]` | lo que sabe (todo, o sobre un tema) |
| `/olvida <número>` | olvida un recuerdo |
| `/repasa` | guarda ya lo importante de la conversación |
| `/nuevo` | chat nuevo (antes guarda lo importante) |
| `/estado` | cuánto sabe y cuánto han hablado hoy |
| `/exportar` | baja las conversaciones para entrenar |
| `/limpiar` · `/salir` | limpia la pantalla · cierra Bod |

Teclas: `Enter` envía, `Shift+Enter` nueva línea, `Esc` para de responder, `↑` repite lo último que escribiste.

## Partes

| Carpeta / archivo | Para qué |
|---|---|
| `chat.html` | el chat estilo terminal |
| `Bod.cs` | el programa de Windows (una ventana con el motor de Edge, WebView2) |
| `servidor/worker.js` | el servidor en Cloudflare: cerebro, memoria y aprendizaje |
| `servidor/wrangler.toml` | la configuración del servidor (modelos de IA, base de datos D1) |
| `construir.ps1` | arma `Bod.exe` y lo instala con acceso directo en el escritorio |
| `iconos/` | el logo de Bod en blanco y negro (`bod.svg`, `bod-negro.svg` para fondos blancos) |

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

## Límites

- La IA gratis de Cloudflare da 10,000 «neuronas» al día para toda la cuenta (unas decenas de conversaciones). Cuando se acaba, Bod lo dice y vuelve a medianoche (hora universal). Mientras tanto puede seguir aprendiendo (`/aprende`, `/leer`).
- La búsqueda en la memoria es por palabras. Más adelante se puede pasar a búsqueda por significado (embeddings + Vectorize).
