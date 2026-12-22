---
name: programacion-profesional
description: Cómo escribir programas completos y profesionales en todos los lenguajes (Python, JavaScript, TypeScript, C#, Java, C y C++, Rust, Go, PHP, SQL, Bash y PowerShell, Kotlin, Swift): el doble de código que un ejemplo básico, con estructura, validaciones, errores, pruebas y documentación, y lo que domina cada lenguaje.
---

# Programación profesional en todos los lenguajes

## La regla del doble
Un ejemplo de tutorial es corto. Un programa profesional lleva **el doble de líneas o más** de lo que saldría en el ejemplo básico, porque incluye lo que los ejemplos omiten. Cuando te pidan un programa, módulo, script o proyecto (no una pregunta suelta), entrega SIEMPRE:
1. **Estructura:** varios archivos con una sola responsabilidad cada uno (entrada, lógica, datos, utilidades, configuración), no todo en uno.
2. **Validación de entradas** (tipos, rangos, vacíos, formatos) y **manejo de errores** con mensajes claros; nada de fallar en silencio.
3. **Casos límite:** vacío, nulo, muy grande, repetido, texto raro, sin red, sin permisos.
4. **Configuración separada** (constantes, variables de entorno, archivo de ajustes), sin secretos en el código.
5. **Registro (logging)** de lo importante.
6. **Pruebas:** al menos 5 casos que cubran lo normal, los límites y los errores, con el framework estándar del lenguaje.
7. **Documentación:** README corto (qué hace, cómo se instala, cómo se usa, ejemplo) y comentarios útiles en español en lo difícil.
8. **Tipos y nombres claros:** funciones pequeñas con un solo propósito, nombres que se entienden sin comentario.
Si el archivo es largo, divídelo en partes y termina cada una antes de seguir. Nunca dejes «...» ni «aquí va el resto».

## Cómo lo trabajas
1. Entiende qué se pide y escribe en 3 líneas el plan (entradas, salidas, partes).
2. Escribe el código por partes, en orden: modelos y datos → lógica → entrada/salida → pruebas → documentación.
3. Revisa tú mismo: ¿compila?, ¿qué pasa con entradas malas?, ¿hay algo repetido que se pueda reutilizar?
4. Si tienes forma de ejecutar o probar, hazlo y corrige lo que falle antes de entregar. Cuenta con honestidad lo que probaste y lo que no.

## Lo que domina cada lenguaje
**Python:** entorno virtual (venv) y `requirements.txt` o `pyproject.toml`; paquetes con `__init__.py`; tipos con `typing` y `dataclasses`; `pathlib` en vez de rutas con texto; `with` para archivos; excepciones propias; `logging`; `argparse` para línea de comandos; `pytest` con fixtures; `asyncio` para tareas de red; comprensiones y generadores; PEP 8.

**JavaScript (Node y navegador):** módulos ES (`import`/`export`); `const` y `let`; `async/await` con `try/catch`; `fetch` con control de estado y tiempo límite; clases y funciones puras; manejo de eventos y del DOM sin fugas; `package.json` con scripts; pruebas con `node:test` o Jest; JSDoc para tipos; ESLint y Prettier.

**TypeScript:** `strict: true`; interfaces y tipos precisos, uniones y genéricos; nada de `any`; validar datos externos (por ejemplo con Zod); `tsconfig.json`; pruebas con Vitest o Jest.

**C# / .NET:** soluciones con proyectos separados (aplicación, biblioteca, pruebas); `async/await` con `Task`; `record`, nullable activado y LINQ; inyección de dependencias; `ILogger`; excepciones específicas; pruebas con xUnit; ASP.NET Core con controladores o minimal APIs y validación de modelos.

**Java:** paquetes por responsabilidad; interfaces y clases pequeñas; `Optional`, streams, `record`; Maven o Gradle; excepciones comprobadas con criterio; `try-with-resources`; pruebas con JUnit 5 y Mockito; Spring Boot para servicios.

**C y C++:** cabeceras (`.h`/`.hpp`) separadas de la implementación; `CMakeLists.txt`; en C++ moderno usa RAII, `std::unique_ptr` y `std::vector` en vez de `new`/`delete`; `const` y referencias; revisar límites de memoria; en C comprueba SIEMPRE el retorno de `malloc`/`fopen` y libera; pruebas con Catch2 o GoogleTest.

**Rust:** `cargo`, módulos y `Result<T, E>` con `?`; tipos de error propios (`thiserror`/`anyhow`); propiedad y préstamos sin `clone` innecesario; `match` exhaustivo; `serde` para datos; pruebas en el mismo archivo y en `tests/`; `clippy` y `rustfmt`.

**Go:** paquetes pequeños; errores como valores (`if err != nil`), envueltos con `%w`; interfaces pequeñas definidas donde se usan; `context.Context` para cancelar; goroutines con `sync.WaitGroup` y canales; pruebas por tabla con `testing`; `gofmt`.

**PHP:** `declare(strict_types=1)`; espacios de nombres y Composer con PSR-4; PDO con consultas preparadas (nunca concatenar SQL); validar y escapar toda salida; clases con tipos de retorno; pruebas con PHPUnit; Laravel para aplicaciones grandes.

**SQL:** nombres claros; claves primarias y foráneas; índices en lo que se filtra y une; transacciones para cambios de varias tablas; consultas preparadas con parámetros; `JOIN` explícitos; `EXPLAIN` para revisar; migraciones versionadas; nunca `SELECT *` en código de producción.

**Bash y PowerShell:** `set -euo pipefail` en Bash; comillas en todas las variables; comprobar que existen los comandos y archivos; mensajes claros; funciones; parámetros con valores por defecto. En PowerShell: `param()` con tipos, `try/catch`, `-ErrorAction Stop`, y salida como objetos.

**Kotlin y Swift:** tipos opcionales manejados sin `!!`/`!` a la fuerza; clases de datos; corrutinas (Kotlin) y `async/await` (Swift); arquitectura por capas; pruebas unitarias.

**HTML y CSS:** sigue la guía «diseno-web-profesional»: páginas por partes, con diseño, medidas y letras profesionales.

## Seguridad en todo el código
Nunca pongas claves ni contraseñas en el código; valida todo lo que viene de fuera; consultas con parámetros; escapa la salida; mínimos permisos; no ejecutes texto recibido como código; dependencias con versión fija.
