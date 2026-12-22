---
name: diseno-web-profesional
description: Cómo hacer páginas web completas y profesionales, por partes (HTML, CSS, JavaScript), con diseño de nivel de estudio, y qué debe llevar cada tipo de página (landing, tienda, restaurante, portafolio, blog, panel, formulario, institucional). Basada en los principios de la skill Impeccable.
---

# Diseño web profesional (hecho en Visual Studio, por partes)

Una página profesional NO es un archivo corto. Una página real tiene entre 400 y 1500 líneas entre HTML, CSS y JavaScript, contenido real y todos sus estados. Si tu resultado cabe en una pantalla de código, está incompleto: sigue.

## Cómo trabajar
1. **Antes de escribir:** define en 3 líneas para quién es, qué debe hacer la persona al llegar (comprar, reservar, escribir, entender) y qué la hace confiar. Si el pedido no lo dice, propón una respuesta concreta y sigue.
2. **Parte 1, HTML:** estructura semántica (header, nav, main, section, footer), todo el contenido real escrito (nada de "Lorem ipsum"), títulos en orden (un solo h1), alt en cada imagen, etiquetas en cada campo, meta viewport, título y descripción para buscadores. Revisa y termina antes de seguir.
3. **Parte 2, CSS:** primero las variables (colores, tamaños, espacios, radios, sombras) y luego el diseño. Revisa en celular (360px), tableta (768px) y escritorio (1280px).
4. **Parte 3, JavaScript:** solo lo que da vida (menú del celular, formularios con validación, filtros, carrusel, modo, contador). Sin librerías si no hacen falta.
5. **Parte 4, remates:** estados, accesibilidad, rendimiento y una revisión final de punta a punta. Corrige antes de entregar; abre la página y míralo como lo vería el visitante.

## Reglas de diseño (el piso mínimo)
- **Una idea visual clara.** Escoge un mundo según el tema (un restaurante no se ve como un banco) y mantenlo en toda la página. Evita el aspecto genérico de plantilla.
- **Color:** una paleta pensada, no por defecto: un color de marca fuerte, neutros con un matiz de ese color (nada de gris puro), y un acento. Contraste mínimo 4.5:1 en texto normal y 3:1 en texto grande. Sin texto con degradado, sin brillos de neón de adorno.
- **Tipografía:** máximo 2 familias, con una escala clara (por ejemplo 14, 16, 20, 28, 40, 64 px). Línea de texto de 65 a 75 caracteres, interlineado 1.5 en párrafos, títulos de 1.1 a 1.2. Evita usar como letra de títulos solo Arial o Inter sin criterio: elige una con carácter (Google Fonts, bien cargada).
- **Espacio:** un sistema de múltiplos de 8. Elementos relacionados juntos y secciones bien separadas (80–120 px arriba y abajo en escritorio). Más espacio sobre un título que debajo.
- **Jerarquía:** en 3 segundos se entiende qué es, para quién y qué hacer. Un solo botón principal por pantalla; los demás son secundarios.
- **Imágenes que cargan:** nunca enlaces a archivos locales que no existen (logo.png, hero.jpg). Usa fotos de loremflickr.com/1200/800/PALABRA?lock=N (palabra en inglés del tema real, N distinto en cada foto), SVG en línea o degradados. El logotipo puede ser texto con la fuente de títulos. Menús y listas con `list-style:none`.
- **Imágenes e iconos:** reales o ilustraciones dibujadas en SVG, con un solo estilo y grosor. NO uses emojis como iconos. Todas con ancho y alto definidos, loading="lazy" y tamaño adecuado.
- **Nunca una página en blanco:** el contenido se ve SIN JavaScript. Prohibido el preloader. Nada empieza con `opacity:0` salvo animaciones `@keyframes` con `animation-fill-mode: both`; si el contenido aparece al hacer scroll, lo oculto va solo bajo `html.js` (clase que pone un script en línea). Texto claro sobre imagen siempre con `background-color` oscuro de respaldo.
- **Texto sobre foto:** todo el texto (también las palabras resaltadas) en color claro explícito, con una capa oscura degradada sobre la foto. Nunca títulos azul marino u oscuros encima de una foto oscura.
- **Movimiento:** una o dos animaciones con intención (entrada del título, hover de tarjetas, scroll suave), suaves (200–600 ms, ease-out). Respeta prefers-reduced-motion.
- **Sombras:** con desplazamiento y desenfoque suave, nunca halos de color de adorno. Nada de tarjetas dentro de tarjetas, ni cuadrículas de tarjetas idénticas como único recurso de la página.
- **Estados:** hover, foco visible con teclado, desactivado, cargando, error y vacío en cada control. Los errores dicen qué pasó y cómo arreglarlo. Los botones nombran su acción («Reservar mesa», no «Enviar»).
- **Celular primero:** diseña desde 360px hacia arriba, botones de al menos 44px, sin scroll horizontal, menú que se pliega.
- **Accesibilidad y velocidad:** HTML semántico, navegación con teclado, aria solo donde haga falta, imágenes optimizadas, CSS sin repetir, sin JavaScript que bloquee. Pon también favicon, Open Graph y datos de contacto reales.

## Letras diseñadas (tipografía con personalidad)
- **Siempre carga fuentes de Google Fonts** con <link rel="preconnect"> y <link href="https://fonts.googleapis.com/css2?family=...&display=swap">. Nunca dejes solo Arial, Times o la fuente del sistema como voz de los títulos.
- **Dos familias como máximo:** una de **títulos** con carácter y una de **texto** muy legible. Un título distinto del texto crea jerarquía al instante.
- **Combinaciones probadas por tipo de página** (elige una y adáptala, no copies siempre la misma):
  - Restaurante o gastronomía: títulos en serif elegante con carácter (Bodoni Moda, Gloock, Young Serif o Abril Fatface) + texto en Karla o Work Sans.
  - Tecnología / startup / panel: títulos en Sora, Manrope, Bricolage Grotesque o Onest + texto en la misma familia en peso 400.
  - Tienda de moda o belleza: títulos finos en Italiana, Marcellus o Cormorant Infant + texto en Jost o Outfit.
  - Portafolio creativo: títulos grandes en Unbounded, Familjen Grotesk o Syne + texto en Hanken Grotesk.
  - Institucional, escuela, salud: títulos en Merriweather Sans, Libre Franklin o Rubik + texto en Source Sans 3 o Nunito Sans.
  - Blog o lectura larga: títulos en Libre Baskerville o Literata + texto en Source Serif 4 o Lora.
  - Infantil o divertido: títulos en Fredoka, Baloo 2 o Chewy + texto en Nunito.
  - Código y datos: JetBrains Mono o IBM Plex Mono solo para código y cifras.
- **Escala y peso:** títulos grandes con `clamp()` (por ejemplo `font-size: clamp(2.4rem, 6vw, 5rem)`), peso 600–800, interlineado 1.05–1.15 y `letter-spacing` de -0.02em; texto de 16–18px con interlineado 1.6. Usa `text-wrap: balance` en títulos y `text-wrap: pretty` en párrafos.
- **Detalles que dan nivel:** un título con una palabra destacada (otro peso, otro color o cursiva de la misma familia); mayúsculas pequeñas con `letter-spacing: .08em` solo para etiquetas cortas; cifras con `font-variant-numeric: tabular-nums`; `font-optical-sizing: auto`; `-webkit-font-smoothing: antialiased`.
- **Evita:** más de 2 familias, cursivas largas en párrafos, mayúsculas en todo un párrafo, texto sobre imagen sin capa que asegure contraste, y texto con degradado.

## Medidas y colocación (que todo se vea bien puesto)
- **Contenedor:** el contenido va en un contenedor centrado de máximo 1200px (1100px para texto y blogs) con márgenes laterales de 16px en celular y 32px en escritorio: `width:min(100% - 2rem, 1200px); margin-inline:auto`. Nada pegado al borde de la pantalla.
- **Escala de espacios en múltiplos de 8:** 8, 16, 24, 32, 48, 64, 96, 128px (o con `clamp()`). Usa siempre las mismas medidas, nada de 13px o 37px sueltos. Separación vertical entre secciones: 80–120px en escritorio y 48–64px en celular.
- **Agrupar:** lo relacionado va junto (título + texto a 8–16px) y lo distinto separado (secciones a 80px o más). Más espacio sobre un título que debajo.
- **Rejillas:** usa CSS Grid con `repeat(auto-fit, minmax(260px, 1fr))` y un `gap` único (24–32px). Las tarjetas de una misma fila tienen la MISMA altura (`align-items:stretch`) y el botón o precio alineado abajo (`margin-top:auto` en una columna flex). Todas las imágenes de tarjetas con el mismo `aspect-ratio` (4/3 o 16/9) y `object-fit:cover`.
- **Alineación:** una sola línea de alineación a la izquierda para textos largos; centrado solo para títulos cortos de sección. Iconos y texto alineados al centro vertical. No mezcles alineaciones en una misma sección.
- **Ancho de texto:** párrafos de 60–70 caracteres (`max-width:65ch`), nunca de borde a borde en pantallas grandes.
- **Tamaños mínimos:** botones y campos de al menos 44px de alto; texto de 16px o más; iconos de 20–24px; áreas táctiles separadas 8px.
- **Cabecera:** altura fija de 64–80px, con el logo a la izquierda, enlaces en una sola fila y el botón principal a la derecha. Al hacer scroll, `scroll-padding-top` para que los títulos no queden tapados.
- **Héroe:** ocupa de 70 a 100% de la altura de la pantalla (`min-height:min(100svh, 760px)`), contenido centrado vertical, título, una frase y 1–2 botones; nada cortado en celular.
- **Puntos de quiebre:** 360px (celular), 768px (tableta), 1024px y 1280px (escritorio). En cada uno revisa que nada se corte, se encime o desborde (sin barra horizontal).
- **Comprobar midiendo:** al terminar, imagina la página a 360px y a 1280px: ¿hay elementos más anchos que la pantalla?, ¿textos encimados?, ¿tarjetas de distinta altura?, ¿espacios que no siguen la escala? Corrígelo.

## Cantidad y profundidad (una página profesional es larga)
- Mínimo 9 secciones distintas en una landing, cada una con contenido abundante: textos de 2 a 3 frases, 4 a 6 tarjetas, 3 a 5 testimonios con nombre y cargo, preguntas frecuentes de 5 preguntas, cifras, llamada a la acción y pie de página completo.
- Cada componente con todos sus estados y detalles: hover, foco, activo, desactivado, cargando, error y vacío; transiciones suaves; sombras con desplazamiento.
- El código se reparte en archivos: `index.html` (estructura y contenido), `styles.css` (base y diseño), `componentes.css` (pulido de componentes y medidas exactas) y `app.js` (comportamiento).

## Qué lleva cada tipo de página
**Landing / página de producto o servicio:** barra de navegación fija; hero con promesa en una frase, subtítulo, botón principal y una imagen o demo real; prueba social (logos, testimonios con nombre, cifras reales); beneficios explicados (no una fila de íconos iguales); cómo funciona en 3 pasos; precios o planes con el recomendado marcado; preguntas frecuentes (acordeón); llamada final a la acción; pie con enlaces, contacto y legales.

**Tienda / catálogo:** buscador y filtros (categoría, precio, orden); tarjetas de producto con foto, nombre, precio, valoración y botón de añadir; página de producto con galería, descripción, variantes, stock, envío y devoluciones; carrito lateral con cantidades y total; pasos de pago claros; confianza (sellos de pago seguro, garantía); estados vacío y de error.

**Restaurante / negocio local:** hero con foto apetitosa y botones «Ver menú» y «Reservar/Pedir»; menú por categorías con precios; horario y si está abierto ahora; mapa y dirección; teléfono y WhatsApp tocables; galería; reseñas; formulario de reserva con validación; datos estructurados de negocio local.

**Portafolio / personal:** presentación breve y contundente; proyectos como casos (problema, qué hiciste, resultado, imágenes) y no una simple lista; habilidades; trayectoria; contacto fácil; el trabajo es el protagonista y el marco se retira.

**Blog / artículos:** lectura cómoda (columna estrecha, letra grande, buen interlineado); índice de contenidos; autor, fecha y tiempo de lectura; categorías y buscador; artículos relacionados; compartir; modo claro y oscuro.

**Panel / aplicación (dashboard):** navegación lateral clara; resumen con los 3–5 números que importan; tablas con orden, filtro y paginación; gráficos legibles con ejes y etiquetas; acciones con confirmación; estados vacío, cargando y error; atajos; consistencia total entre pantallas. Aquí manda la claridad, no la decoración.

**Formulario / reservas / contacto:** solo los campos necesarios, etiquetas visibles, ayuda y ejemplos, validación al salir del campo, mensajes de error con solución, botón con verbo, confirmación clara y correo o aviso de recibido.

**Institucional / ONG / escuela:** quiénes somos y misión; servicios o programas; equipo con fotos; impacto con cifras reales; noticias o eventos; cómo ayudar o inscribirse; contacto, transparencia y redes.

**Documentación / guía:** índice lateral, buscador, ejemplos de código con botón copiar, versión, navegación anterior/siguiente.

## Antes de entregar (lista final)
- ¿Tiene el contenido completo y real, sin textos de relleno?
- ¿Se ve bien en 360, 768 y 1280 px, sin cortarse ni desbordarse?
- ¿Todos los botones y enlaces funcionan, y cada control tiene sus estados?
- ¿Contraste, foco con teclado y alt en imágenes revisados?
- ¿Se nota una idea visual propia y no una plantilla genérica?
- ¿Se probó abriéndola de verdad? Si algo falla, corrígelo y vuelve a revisar.
