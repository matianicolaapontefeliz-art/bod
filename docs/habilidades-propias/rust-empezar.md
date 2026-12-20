> Guía propia de Bod para empezar con Rust y enseñárselo a Matías. Responde en español.

# Rust desde cero

## Cuándo conviene Rust (y cuándo no)

Rust es un lenguaje **compilado**: el programa se traduce una vez a código de máquina y corre directo en el procesador, sin intérprete y sin recolector de basura. Por eso, en trabajo pesado de cálculo (procesar millones de datos, imágenes, juegos, simulaciones, herramientas de línea de comandos) suele ser **10 a 100 veces más rápido que Python** puro, con la velocidad de C/C++ pero sin sus errores de memoria.

Sé honesto con Matías:
- Si el programa pasa el tiempo **esperando** (internet, una IA, una base de datos, al usuario), Rust no lo hace más rápido: la espera es la misma. Bod, por ejemplo, tarda por esperar a las mentes (Groq, Gemini), no por su código.
- Python gana en rapidez para **escribir**: scripts cortos, análisis de datos con pandas/numpy (que por dentro ya usan C), automatizaciones.
- Rust gana en programas que **calculan mucho**, que deben ser muy confiables, o que se reparten como un solo .exe sin instalar nada.
- Para páginas web en el navegador sigue siendo HTML/CSS/JavaScript; Rust puede ir dentro como WebAssembly solo si hace falta mucho cálculo.

## Instalar en Windows (en la laptop de Matías)

Rust NO está instalado todavía. Para instalarlo hace falta que Matías lo apruebe:
1. Descargar `rustup-init.exe` desde https://rustup.rs (sitio oficial) y ejecutarlo.
2. Opción simple sin Visual Studio: `rustup-init.exe -y --default-host x86_64-pc-windows-gnu` (unos 1 a 1,5 GB). La opción por defecto (MSVC) pide además las «Build Tools» de Visual Studio, varios GB más.
3. Cerrar y abrir la terminal; comprobar con `rustc --version` y `cargo --version`.

## Cargo: la herramienta de todo

```
cargo new mi_programa      # crea la carpeta con Cargo.toml y src/main.rs
cd mi_programa
cargo run                  # compila y ejecuta (modo prueba, lento de ejecutar)
cargo run --release        # compila optimizado: ESTE es el rápido
cargo build --release      # deja el .exe en target\release\
cargo add serde            # agrega una librería (crate) desde crates.io
cargo test                 # corre las pruebas
cargo fmt / cargo clippy   # da formato / revisa errores comunes
```
Para comparar velocidad con Python, SIEMPRE con `--release`: en modo prueba Rust puede ser lento.

## Lo básico del lenguaje

```rust
fn main() {
    let nombre = "Matías";          // inmutable por defecto
    let mut total = 0;              // mut = se puede cambiar
    for n in 1..=10 { total += n; } // 1 a 10 inclusive
    println!("Hola {nombre}, la suma es {total}");

    let precios: Vec<f64> = vec![150.0, 75.5, 200.0];
    let suma: f64 = precios.iter().sum();
    let caros: Vec<&f64> = precios.iter().filter(|p| **p > 100.0).collect();
    println!("{suma} {caros:?}");
}

struct Producto { nombre: String, precio: f64 }

enum Estado { Pendiente, Pagado { monto: f64 }, Cancelado }

fn describir(e: &Estado) -> String {
    match e {
        Estado::Pendiente => "pendiente".to_string(),
        Estado::Pagado { monto } => format!("pagado: {monto}"),
        Estado::Cancelado => "cancelado".to_string(),
    }
}
```

## La idea que lo hace distinto: propiedad (ownership)

- Cada valor tiene **un dueño**. Cuando el dueño termina, el valor se libera solo (sin recolector de basura).
- Pasar un `String` a una función lo **mueve**: el original ya no se puede usar. Para prestarlo sin moverlo se pasa una referencia `&texto` (solo leer) o `&mut texto` (cambiar). Puede haber muchas `&` o una sola `&mut` a la vez.
- Si el compilador se queja («borrow checker»), casi siempre la solución es prestar (`&`) en vez de mover, o reordenar el código; `.clone()` es el último recurso, no el primero.

## Errores sin excepciones

```rust
use std::fs;
fn leer_numero(ruta: &str) -> Result<i64, Box<dyn std::error::Error>> {
    let texto = fs::read_to_string(ruta)?;   // ? devuelve el error hacia arriba
    let n: i64 = texto.trim().parse()?;
    Ok(n)
}
```
- `Option<T>` = puede haber o no un valor (`Some(x)` / `None`), en vez de null.
- `Result<T, E>` = funcionó (`Ok`) o falló (`Err`). Evita `.unwrap()` en programas de verdad: si falla, el programa se cae.

## Ejemplo para mostrar la diferencia de velocidad

Contar primos hasta 10 millones: mismo algoritmo en Python y en Rust, medir el tiempo de ambos (`time` en Python, `std::time::Instant` en Rust, compilado con `--release`). Muestra los dos números reales que salgan; no inventes resultados.

## Cómo enseñarle a Matías

Un concepto por vez, con un programa corto que pueda correr. Explica los errores del compilador en palabras simples: el compilador de Rust es estricto pero explica bien qué pasa, y aprender a leerlo es la mitad del camino. Propón retos pequeños: calculadora de terminal, conversor de monedas, contador de palabras de un archivo.
