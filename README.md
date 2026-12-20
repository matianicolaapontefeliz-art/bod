<p align="center"><img src="iconos/bod-512.png" width="120" alt="Bod"></p>

# Bod

**Bod** es el asistente de [Empanadas Real](https://matianicolaapontefeliz-art.github.io/empanadas-real/), ahora como programa de escritorio para Windows.
Al abrirlo es solo un chat, con aspecto de terminal: fondo negro, letra de consola y nada más.

```
> vendí 10 de res a Juana, ya pagó
bod> ¡Dale! Anoto 10 empanadas de res para Juana, pagado en efectivo.
  ✓ Anotado  Venta RD$400 · 10 Empanada de res · Juana · Efectivo   [Deshacer]
> ¿cuánto gané hoy?
bod> Hoy llevas RD$400 en ventas y RD$0 en gastos. Ganancia: RD$400.
```

## Qué hace

- Anota ventas, fiados, gastos e inventario escribiéndole como a una persona.
- Responde cuánto vendiste, gastaste o ganaste, quién te debe y qué queda.
- Aprende lo que le enseñas («recuerda que las grandes son las de harina») y lo recuerda en todos tus aparatos.
- Usa la misma cuenta y los mismos datos que la app de Empanadas Real.

## Comandos

| Comando | Qué hace |
|---|---|
| `/ayuda` | muestra los comandos |
| `/nuevo` | empieza un chat nuevo |
| `/aprendido` | lo que Bod ha aprendido |
| `/app` | abre la app completa en el navegador |
| `/salir` | cierra Bod |

## Cómo funciona

`Bod.exe` es una ventana pequeña (35 KB) que usa el motor de Edge que ya trae Windows (WebView2).
Abre la app web de Empanadas Real en modo «solo Bod» y le pone la cara de terminal (`terminal.css`)
y los comandos (`terminal.js`). Lo que Bod entiende, anota y aprende vive en la app web,
así que el programa siempre usa la versión más nueva sin tener que reinstalarlo.

| Archivo | Para qué |
|---|---|
| `Bod.cs` | el programa (la ventana) |
| `terminal.css` | el aspecto de terminal |
| `terminal.js` | deja solo el chat y agrega los comandos |
| `iconos/` | el logo de Bod en blanco y negro (`bod.svg`, `bod-negro.svg` para fondos blancos) |
| `construir.ps1` | arma `Bod.exe` y lo instala con acceso en el escritorio |

## Instalar

Windows 10 u 11. No hace falta instalar nada más: usa el compilador de C# y el motor de Edge que ya vienen con Windows.
En PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File construir.ps1
```

La primera vez descarga de NuGet (Microsoft) las piezas de WebView2, unos 10 MB.
Bod queda en `%LOCALAPPDATA%\Programs\Bod`, con acceso directo en el escritorio y en el menú Inicio.
La primera vez entra con tu usuario y contraseña de Empanadas Real; después se queda guardado.
