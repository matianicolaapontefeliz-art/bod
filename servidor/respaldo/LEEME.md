# Servidor de respaldo de XIOM.IA (fuera de Cloudflare)

Corre el MISMO `worker.js` en Deno Deploy (o Node, Fly.io, Render…). Usa solo Turso como base de datos y las mentes de internet (Groq, Cerebras, Gemini…); no tiene la IA de Cloudflare.

## Armar el archivo
`node servidor/respaldo/construir.mjs` → `servidor/respaldo/dist/servidor.mjs` (un solo archivo con todo).

## Variables de entorno (se ponen en el panel del proveedor, nunca en GitHub)
TURSO_URL, TURSO_TOKEN, CLAVE_BOD (la misma del servidor principal), y las claves de las mentes: GROQ_CLAVE, GEMINI_CLAVE, CEREBRAS_CLAVE, OPENROUTER_CLAVE, ZAI_CLAVE, DEEPSEEK_CLAVE (las que uses), más GOOGLE_ID/GOOGLE_SECRETO/GITHUB_TOKEN si usas esas funciones.
RESPALDO_ACTIVO=1 enciende las tareas programadas (estudio de Luz): solo cuando el principal esté caído.

## Deno Deploy
Nueva app desde el repositorio `bod`, archivo de entrada `servidor/respaldo/dist/servidor.mjs`, sin paso de compilación.

## Probar en local
`TURSO_URL=… TURSO_TOKEN=… CLAVE_BOD=… node servidor/respaldo/dist/servidor.mjs` y abrir http://127.0.0.1:8787/
