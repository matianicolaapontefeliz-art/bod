/* Kit de diseño de XIOM.IA para las páginas web que crea.
   Todo lo que hace que una página se vea bien y funcione (medidas, menú del celular, tarjetas, carrito, formulario a WhatsApp…)
   ya está escrito y probado aquí; XIOM.IA pone el contenido, los colores, las secciones y su toque propio.
   OJO: el CSS y el JavaScript van en String.raw: no usar la comilla invertida ni «${» dentro de ellos. */

/* ---------- Estilos (dirección de arte). Cada uno: letras, forma, colores por defecto y su sello ---------- */
export const ESTILOS = {
  editorial: {
    nombre: 'editorial', para: 'abogados, escritores, consultores, librerías, blogs, revistas',
    titulos: ['Newsreader', 'ital,opsz,wght@0,6..72,400..700', "Georgia, 'Times New Roman', serif", 600], texto: ['Karla', 'wght@400;500;700', "system-ui, 'Segoe UI', sans-serif"],
    radio: '4px', radioChico: '3px', radioBoton: '3px', sombra: '0 1px 2px rgb(20 14 8/.05),0 14px 30px -18px rgb(20 14 8/.25)',
    colores: { fondo: '#faf8f4', texto: '#1b1915', primario: '#8a2b1f', acento: '#2c5f4a' },
    sello: String.raw`
/* Sello editorial: líneas finas y aire de revista */
.titulo-seccion{border-top:1px solid var(--borde);padding-top:1.75rem;max-width:52rem}
.titulo-seccion--centro{border-top:0;padding-top:0}
.tarjeta{border:0;border-top:1px solid var(--borde);border-radius:0;background:transparent}
.tarjeta:hover{transform:none;box-shadow:none}
.tarjeta:hover h3{color:var(--tinta-primario)}
.tarjeta__cuerpo{padding:1.1rem 0 1.4rem}
.tarjeta__foto{border-radius:var(--radio)}
.opinion{border-width:1px 0 0;border-radius:0;background:transparent;padding:1.5rem 0}
.opinion--grande{padding:2.5rem 0}
.portada--dividida .portada__imagen img{aspect-ratio:3/4}
`,
  },
  calido: {
    nombre: 'cálido', para: 'panaderías, restaurantes, cafeterías, comida casera, reposterías, artesanías, colmados',
    titulos: ['Young Serif', '', "Georgia, 'Times New Roman', serif", 400], texto: ['Karla', 'wght@400;500;700', "system-ui, 'Segoe UI', sans-serif"],
    radio: '18px', radioChico: '12px', radioBoton: '999px', sombra: '0 1px 2px rgb(70 35 10/.07),0 16px 32px -18px rgb(70 35 10/.32)',
    colores: { fondo: '#fbf6ee', texto: '#2a1c12', primario: '#a4461d', acento: '#3f6b3a' },
    sello: String.raw`
/* Sello cálido: arcos como de horno y formas suaves */
.portada--dividida .portada__imagen img{border-radius:999px 999px var(--radio) var(--radio);aspect-ratio:4/5}
.dividida__foto img{border-radius:var(--radio) var(--radio) 999px 999px}
.tarjeta{border-color:transparent;box-shadow:0 1px 0 var(--borde)}
.carta__grupo h3{border-bottom:2px dashed var(--borde)}
.marca__signo{border-radius:50%}
`,
  },
  fuerte: {
    nombre: 'fuerte', para: 'gimnasios, barberías, talleres, autos, deportes, seguridad',
    titulos: ['Barlow Condensed', 'wght@600;700;800', "'Arial Narrow', system-ui, sans-serif", 800], texto: ['Barlow', 'wght@400;500;600', "system-ui, 'Segoe UI', sans-serif"],
    radio: '4px', radioChico: '2px', radioBoton: '2px', sombra: '0 2px 2px rgb(0 0 0/.12),0 18px 34px -20px rgb(0 0 0/.55)',
    colores: { fondo: '#101113', texto: '#f2f0eb', primario: '#f2b705', acento: '#e5532d' },
    sello: String.raw`
/* Sello fuerte: mayúsculas apretadas y cortes en diagonal */
h1,h2,h3,.marca,.cifras strong,.plan__precio strong,.opinion--grande blockquote p{text-transform:uppercase;letter-spacing:0}
h1{font-size:clamp(3.1rem,1.6rem + 6.4vw,6rem);line-height:.94}
h2{font-size:clamp(2.4rem,1.5rem + 3.4vw,4rem);line-height:.98}
h3{font-size:clamp(1.4rem,1.2rem + .7vw,1.75rem)}
.boton{text-transform:uppercase;letter-spacing:.06em;font-size:.95rem}
.portada--foto{clip-path:polygon(0 0,100% 0,100% calc(100% - 2.5vw),0 100%);z-index:1}
.portada--foto+.seccion{margin-top:calc(-2.5vw - 1px)}
.portada--dividida .portada__imagen img{clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);border-radius:0}
.tarjeta{background:var(--superficie)}
.carta__linea h4{text-transform:uppercase;letter-spacing:.02em}
.paso::before{border-radius:var(--radio-chico)}
`,
  },
  obra: {
    nombre: 'obra', para: 'ferreterías, materiales de construcción, pinturas, constructoras, plomería, electricidad',
    titulos: ['Archivo', 'wght@600;800', "'Arial Black', system-ui, sans-serif", 800], texto: ['Public Sans', 'wght@400;500;700', "system-ui, 'Segoe UI', sans-serif"],
    radio: '6px', radioChico: '4px', radioBoton: '6px', sombra: '0 1px 0 rgb(20 20 20/.08),0 12px 24px -18px rgb(20 20 20/.4)',
    colores: { fondo: '#f6f5f1', texto: '#1c1d1f', primario: '#0f4c81', acento: '#e08a00' },
    sello: String.raw`
/* Sello de obra: cinta de seguridad, tornillos en las esquinas y etiquetas de estante */
h1,h2{letter-spacing:-.025em}
.cabecera{border-bottom:6px solid;border-image:repeating-linear-gradient(135deg,var(--acento) 0 14px,var(--texto) 14px 28px) 6}
.portada--dividida .portada__imagen img{border-radius:var(--radio);aspect-ratio:5/4;box-shadow:-14px 14px 0 var(--acento)}
.tarjeta{border:2px solid var(--texto);border-radius:var(--radio)}
.tarjeta .precio{display:inline-block;padding:.3rem .65rem;background:var(--acento);color:var(--sobre-acento);border-radius:var(--radio-chico);font-weight:800}
.tarjeta__icono{border-radius:var(--radio-chico)}
.paso::before{border-radius:var(--radio-chico)}
`,
  },
  limpio: {
    nombre: 'limpio', para: 'clínicas, dentistas, médicos, escuelas, contadores, seguros, fundaciones, iglesias',
    titulos: ['Libre Franklin', 'wght@500;600;700;800', "system-ui, 'Segoe UI', sans-serif", 700], texto: ['Source Sans 3', 'wght@400;600;700', "system-ui, 'Segoe UI', sans-serif"],
    radio: '14px', radioChico: '10px', radioBoton: '10px', sombra: '0 1px 2px rgb(10 40 60/.06),0 18px 36px -22px rgb(10 40 60/.3)',
    colores: { fondo: '#f8fbfc', texto: '#12262f', primario: '#0b6e8a', acento: '#c2540a' },
    sello: String.raw`
/* Sello limpio: tarjetas que flotan y mucho aire */
.tarjeta{border:0;box-shadow:var(--sombra)}
.tarjeta:hover{box-shadow:0 30px 50px -28px rgb(10 40 60/.35)}
.rasgo__icono,.tarjeta__icono{border-radius:50%}
.portada--dividida .portada__imagen img{aspect-ratio:1/1;border-radius:2rem}
.opinion{border:0;box-shadow:var(--sombra)}
`,
  },
  moderno: {
    nombre: 'moderno', para: 'software, apps, agencias, marketing, tecnología, coworking, startups, cursos online',
    titulos: ['Bricolage Grotesque', 'opsz,wght@12..96,500..800', "system-ui, 'Segoe UI', sans-serif", 700], texto: ['Onest', 'wght@400;500;600', "system-ui, 'Segoe UI', sans-serif"],
    radio: '22px', radioChico: '12px', radioBoton: '12px', sombra: '0 1px 2px rgb(20 20 60/.07),0 24px 44px -26px rgb(20 20 60/.35)',
    colores: { fondo: '#f7f7fb', texto: '#15162b', primario: '#3f37c9', acento: '#0a8f6a' },
    sello: String.raw`
/* Sello moderno: cuadrícula fina y superficies teñidas */
.portada--centrada{background-image:linear-gradient(color-mix(in srgb,var(--texto) 6%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--texto) 6%,transparent) 1px,transparent 1px);background-size:3.5rem 3.5rem;background-position:center top}
.tarjeta{border:1px solid color-mix(in srgb,var(--primario) 18%,transparent)}
.portada__imagen img{box-shadow:var(--sombra)}
.seccion--oscuro{background-image:radial-gradient(120% 90% at 100% 0,color-mix(in srgb,var(--primario) 35%,transparent),transparent 60%)}
.plan--destacado{background:var(--tinte)}
`,
  },
  elegante: {
    nombre: 'elegante', para: 'salones de belleza, spa, moda, joyerías, bodas, floristerías, perfumería, fotografía',
    titulos: ['Cormorant Garamond', 'ital,wght@0,500;0,600;0,700;1,500', "Georgia, 'Times New Roman', serif", 600], texto: ['Jost', 'wght@300;400;500;600', "system-ui, 'Segoe UI', sans-serif"],
    radio: '2px', radioChico: '2px', radioBoton: '0', sombra: '0 1px 2px rgb(40 20 20/.05),0 22px 40px -28px rgb(40 20 20/.35)',
    colores: { fondo: '#faf7f5', texto: '#231c1e', primario: '#7b3f55', acento: '#8a6d3b' },
    sello: String.raw`
/* Sello elegante: serif grande, mucho espacio y líneas delgadas */
:root{--seccion:clamp(4.5rem,11vw,9rem)}
h1{font-weight:500;font-size:clamp(3rem,1.6rem + 6vw,6rem);letter-spacing:-.02em}
h2{font-weight:500;font-size:clamp(2.4rem,1.6rem + 3vw,3.75rem)}
h3{font-size:clamp(1.45rem,1.25rem + .7vw,1.85rem)}
.boton{text-transform:uppercase;letter-spacing:.14em;font-size:.82rem;font-weight:500}
.menu ul a{font-weight:400;letter-spacing:.04em}
.tarjeta{border:0;background:transparent}
.tarjeta:hover{box-shadow:none}
.tarjeta__foto{aspect-ratio:3/4}
.tarjeta__cuerpo{padding:1.25rem 0 0}
.carta__linea h4{font:600 1.35rem var(--fuente-titulos)}
.marca__signo{background:transparent;color:var(--tinta-primario);border:1px solid currentColor;border-radius:50%}
.opinion{border:0;background:transparent;text-align:center;align-items:center}
.opinion--grande blockquote p{font-style:italic;margin-inline:auto}
`,
  },
  alegre: {
    nombre: 'alegre', para: 'niños, guarderías, juguetes, mascotas, veterinarias, heladerías, fiestas, cumpleaños',
    titulos: ['Fredoka', 'wght@500;600;700', "system-ui, 'Segoe UI', sans-serif", 600], texto: ['Nunito', 'wght@400;600;700', "system-ui, 'Segoe UI', sans-serif"],
    radio: '26px', radioChico: '16px', radioBoton: '999px', sombra: '0 2px 0 rgb(30 20 60/.06),0 18px 34px -20px rgb(30 20 60/.35)',
    colores: { fondo: '#fffaf2', texto: '#2b2350', primario: '#d0366a', acento: '#0d8a80' },
    sello: String.raw`
/* Sello alegre: bloques redondos y movimiento al tocar */
.seccion--color,.seccion--oscuro{margin-inline:clamp(.5rem,2vw,1.5rem);border-radius:2.75rem}
.tarjeta{border:2px solid var(--borde)}
.tarjeta:hover{transform:translateY(-6px) rotate(-.7deg)}
.portada--dividida .portada__imagen img{border-radius:42% 58% 55% 45%/48% 44% 56% 52%;aspect-ratio:1/1}
.marca__signo{transform:rotate(-8deg);border-radius:14px}
`,
  },
  viajero: {
    nombre: 'viajero', para: 'turismo, hoteles, villas, tours, excursiones, inmobiliarias, eventos',
    titulos: ['Gloock', '', "Georgia, 'Times New Roman', serif", 400], texto: ['Hanken Grotesk', 'wght@400;500;600;700', "system-ui, 'Segoe UI', sans-serif"],
    radio: '12px', radioChico: '8px', radioBoton: '999px', sombra: '0 1px 2px rgb(5 35 40/.07),0 22px 40px -24px rgb(5 35 40/.38)',
    colores: { fondo: '#f7f9f8', texto: '#10262a', primario: '#0f6d6a', acento: '#c25b12' },
    sello: String.raw`
/* Sello viajero: fotos grandes que mandan */
.portada--foto{min-height:min(94svh,880px)}
.tarjeta__foto{aspect-ratio:4/5}
.galeria{grid-auto-rows:clamp(11rem,22vw,19rem)}
.titulo-seccion h2{font-size:clamp(2.2rem,1.4rem + 3.2vw,4rem)}
`,
  },
};
export const estiloDe = id => ESTILOS[id] || ESTILOS.limpio;

/* ---------- Iconos: un solo trazo, dibujados para el kit ---------- */
const P = {
  estrella: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  corazon: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  ubicacion: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  telefono: '<path d="M6.6 3.5h2.8l1.4 4-2 1.4a12 12 0 0 0 6.3 6.3l1.4-2 4 1.4v2.8a2 2 0 0 1-2 2C11 19.4 4.6 13 4.6 5.5a2 2 0 0 1 2-2z"/>',
  whatsapp: '<path d="M4 20l1.3-4.2A8.2 8.2 0 1 1 8.3 18.7z"/><path d="M9.2 8.6c-.6.8-.5 2.2.9 3.9s2.9 2.4 4 2.3c.7-.1 1.2-.6 1.4-1.2l-1.9-1-.8.9c-1-.3-2.3-1.6-2.6-2.6l.9-.8-.9-1.9c-.4 0-.8.2-1 .4z"/>',
  correo: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  calendario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/>',
  chat: '<path d="M4.5 5.5h15v10h-8l-4.5 3.5v-3.5h-2.5z"/>',
  camion: '<path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3.2v2.8h-7z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  bolsa: '<path d="M5.5 8.5h13l-1 12h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
  dinero: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 12h.01M17.5 12h.01"/>',
  tarjeta: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 14.5h4"/>',
  escudo: '<path d="M12 3.5l7 2.5v5.5c0 4.6-3 8-7 9.5-4-1.5-7-4.9-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  chispa: '<path d="M12 3.5c.8 4.6 2.9 6.7 7.5 7.5-4.6.8-6.7 2.9-7.5 7.5-.8-4.6-2.9-6.7-7.5-7.5 4.6-.8 6.7-2.9 7.5-7.5z"/>',
  rayo: '<path d="M13 3L5.5 13.5H11l-1 7.5 7.5-10.5H12z"/>',
  hoja: '<path d="M19.5 4.5C10 4.5 5 9 5 14.5a5 5 0 0 0 5 5c5.5 0 9.5-5 9.5-15z"/><path d="M5 20c2.5-5.5 6-8.5 10-10"/>',
  cafe: '<path d="M4.5 9.5h12v4a5.5 5.5 0 0 1-5.5 5.5h-1a5.5 5.5 0 0 1-5.5-5.5z"/><path d="M16.5 11h1.2a2.6 2.6 0 0 1 0 5.2h-2M8 3.5c-1 1.3 1 2.2 0 3.5M12 3.5c-1 1.3 1 2.2 0 3.5"/>',
  comida: '<path d="M7 3.5v7a2 2 0 0 0 4 0v-7M9 12.5v8M17 3.5c-1.8 1-2.8 3.4-2.8 6.5 0 2 1 2.8 2.8 2.8zM17 12.8v7.7"/>',
  pan: '<path d="M4 11.5a4 4 0 0 1 4-6h8a4 4 0 0 1 4 6c-.6.6-1 1-1 1.5v5.5H5V13c0-.5-.4-.9-1-1.5z"/><path d="M9 9l1.5 2M13 9l1.5 2"/>',
  pizza: '<path d="M4 6.5c5-3 11-3 16 0L12 21z"/><circle cx="10" cy="10" r="1.2"/><circle cx="14" cy="11.5" r="1.2"/><circle cx="12" cy="15" r="1.2"/>',
  tijeras: '<circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.6 8.4L20 18M8.6 15.6L20 6"/>',
  pesa: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  diente: '<path d="M12 6c-1.6-1.2-3.4-2-5-1.2C4.6 5.9 4.8 9 5.7 11.5c.8 2.3.8 4.3 1.4 6.8.3 1.5 1.8 1.8 2.3.3l1.1-3.6c.3-1 2.7-1 3 0l1.1 3.6c.5 1.5 2 1.2 2.3-.3.6-2.5.6-4.5 1.4-6.8.9-2.5 1.1-5.6-1.3-6.7C15.4 4 13.6 4.8 12 6z"/>',
  salud: '<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/>',
  herramienta: '<path d="M14.5 6.5a4 4 0 0 1 5-3.8l-2.7 2.7.3 2.3 2.3.3 2.7-2.7a4 4 0 0 1-5.6 4.7l-7.6 9.2a2 2 0 0 1-2.9-2.9l9.2-7.6a4 4 0 0 1-.7-2.2z"/>',
  auto: '<path d="M5 16.5H3.5V12l2-5h13l2 5v4.5H19M8.5 16.5h7"/><circle cx="7" cy="16.5" r="1.8"/><circle cx="17" cy="16.5" r="1.8"/><path d="M4 11.5h16"/>',
  casa: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  maleta: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5h6v2.5M3.5 13h17"/>',
  avion: '<path d="M10.5 21l1.5-6-7 1-1-2 7-4-1.5-6.5 2-.5 4.5 6 4.5-.5c1.7 0 1.7 3 0 3l-4.5.5-3.5 8.5z"/>',
  camara: '<path d="M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  paleta: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.1-1.6-1.1-2.7s.9-1.7 2.2-1.7h2.2c2 0 3.4-1.4 3.4-3.4C20.5 6.7 16.7 3.5 12 3.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/>',
  codigo: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/>',
  monitor: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.5V20"/>',
  birrete: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c3 2.5 8 2.5 11 0v-4.5M21.5 9.5v5"/>',
  libro: '<path d="M4 5.5c3-1.3 5.5-1 8 .8 2.5-1.8 5-2.1 8-.8V19c-3-1.3-5.5-1-8 .8-2.5-1.8-5-2.1-8-.8zM12 6.3V19.8"/>',
  mascota: '<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6.5" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M12 11c-2.8 0-5.5 3.8-5.5 6 0 1.5 1.3 2.3 2.8 2.3 1 0 1.7-.6 2.7-.6s1.7.6 2.7.6c1.5 0 2.8-.8 2.8-2.3 0-2.2-2.7-6-5.5-6z"/>',
  flor: '<circle cx="12" cy="9" r="2"/><path d="M12 7c0-2.5 1.5-3.5 3-3s2 2.5 0 4c2.5-.5 4 1 3.5 2.5s-2.5 2-4 .5c1 2.3 0 4-1.5 4s-2.5-1.7-1-4c-2.5 1.5-4.2.8-4.5-.7s1.2-3 3.5-2.3c-1.5-2-.9-3.9.5-4.2s2.5.7 2.5 3.2zM12 15v6M12 19c-2-2-4-2-5-1.5M12 19c2-2 4-2 5-1.5"/>',
  regalo: '<path d="M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20M12 7.5c-1.5-3-5.5-3.5-5.5-1.2S9.5 7.5 12 7.5zM12 7.5c1.5-3 5.5-3.5 5.5-1.2S14.5 7.5 12 7.5z"/>',
  usuarios: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M15.5 5.8a3 3 0 0 1 0 5.4M17 14.8c1.8.6 3 2 3.5 4.2"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arriba: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  carrito: '<path d="M3 4.5h2.5l2 10.5h10l2.5-7.5H6.5"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
};
export const NOMBRES_ICONOS = Object.keys(P).filter(k => !['flecha', 'arriba', 'carrito', 'cerrar', 'check'].includes(k));
const SINONIMOS_ICONO = { envio: 'camion', delivery: 'camion', entrega: 'camion', medico: 'salud', clinica: 'salud', dentista: 'diente', dental: 'diente', peluqueria: 'tijeras', barberia: 'tijeras', corte: 'tijeras', gimnasio: 'pesa', fitness: 'pesa', taller: 'herramienta', reparacion: 'herramienta', carro: 'auto', hotel: 'casa', viaje: 'maleta', turismo: 'maleta', foto: 'camara', diseno: 'paleta', software: 'codigo', web: 'monitor', curso: 'birrete', educacion: 'birrete', escuela: 'birrete', perro: 'mascota', veterinaria: 'mascota', flores: 'flor', equipo: 'usuarios', pago: 'tarjeta', precio: 'dinero', horario: 'reloj', tiempo: 'reloj', seguro: 'escudo', garantia: 'escudo', calidad: 'estrella', fresco: 'hoja', natural: 'hoja', rapido: 'rayo', amor: 'corazon', ubicacion: 'ubicacion', mapa: 'ubicacion', mensaje: 'chat', reserva: 'calendario', cita: 'calendario', compra: 'bolsa', tienda: 'bolsa', empanada: 'pan', panaderia: 'pan', restaurante: 'comida', pizza: 'pizza', bebida: 'cafe' };
export function icono(nombre, clase = '') {
  const n = String(nombre || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const d = P[n] || P[SINONIMOS_ICONO[n]] || P.chispa;
  return '<svg' + (clase ? ' class="' + clase + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
}

/* ---------- Base de estilos: medidas, componentes y estados ---------- */
export const KIT_CSS = String.raw`/* ===== Base del sitio (kit de diseño de XIOM.IA) =====
   Los colores y las letras están en marca.css; aquí se definen las medidas, los componentes y sus estados. */

:root{
  --max:1180px;
  --margen:clamp(1.15rem,4.5vw,2.5rem);
  --seccion:clamp(4rem,9vw,7.5rem);
  --salida:cubic-bezier(.16,1,.3,1);
}
/* Colores derivados: se recalculan en cada bloque que cambia de fondo, así el texto siempre se lee */
:root,.seccion,.portada,.cabecera,.pie,.carrito,.lightbox{
  --texto-suave:color-mix(in srgb,var(--texto) 78%,var(--fondo));
  --borde:color-mix(in srgb,var(--texto) 14%,transparent);
  --tinte:color-mix(in srgb,var(--primario) 13%,var(--superficie));
  --boton:var(--primario);
  --sobre-boton:var(--sobre-primario);
}

/* ---------- Reinicio y texto ---------- */
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
html{scroll-behavior:smooth;scroll-padding-top:5.5rem;-webkit-text-size-adjust:100%;scrollbar-color:color-mix(in srgb,var(--texto) 30%,transparent) transparent}
body{margin:0;background:var(--fondo);color:var(--texto);font-family:var(--fuente-texto);font-size:clamp(1rem,.96rem + .22vw,1.125rem);line-height:1.65;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;overflow-x:clip}
img,svg,video{max-width:100%;display:block}
img{height:auto}
h1,h2,h3,h4{font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);line-height:1.12;letter-spacing:-.015em;margin:0;text-wrap:balance;overflow-wrap:break-word}
h1{font-size:clamp(2.55rem,1.45rem + 4.8vw,5.25rem);line-height:1.03;letter-spacing:-.03em}
h2{font-size:clamp(2rem,1.35rem + 2.6vw,3.25rem);letter-spacing:-.022em}
h3{font-size:clamp(1.22rem,1.1rem + .55vw,1.5rem);line-height:1.22}
h4{font-size:1.08rem;line-height:1.3}
p{margin:0;max-width:68ch;text-wrap:pretty}
p+p{margin-top:1em}
a{color:var(--tinta-primario);text-underline-offset:.2em;text-decoration-thickness:.07em}
ul,ol{margin:0;padding:0;list-style:none}
figure,blockquote,dl,dd{margin:0}
::selection{background:var(--primario);color:var(--sobre-primario)}
:focus-visible{outline:3px solid var(--tinta-primario);outline-offset:3px}
input,select,textarea{caret-color:var(--primario);accent-color:var(--primario)}

/* ---------- Estructura ---------- */
.contenedor{width:min(100% - 2*var(--margen),var(--max));margin-inline:auto}
.contenedor--angosto{max-width:820px}
.seccion{padding-block:var(--seccion);background:var(--fondo);color:var(--texto);position:relative}
.seccion--suave{--fondo:var(--fondo-suave)}
.seccion--oscuro{--fondo:var(--oscuro);--texto:var(--sobre-oscuro);--superficie:color-mix(in srgb,var(--sobre-oscuro) 7%,var(--oscuro));--tinta-primario:var(--tinta-oscura)}
.seccion--color{--fondo:var(--primario);--texto:var(--sobre-primario);--superficie:color-mix(in srgb,var(--sobre-primario) 10%,var(--primario));--tinta-primario:var(--sobre-primario)}
.seccion--color{--texto-suave:var(--sobre-primario);--boton:var(--sobre-primario);--sobre-boton:var(--primario);--tinte:color-mix(in srgb,var(--sobre-primario) 14%,var(--primario))}
.titulo-seccion{margin-bottom:clamp(2.25rem,4.5vw,3.5rem);max-width:46rem}
.titulo-seccion p{margin-top:.85rem;color:var(--texto-suave);font-size:1.08em}
.titulo-seccion--centro{margin-inline:auto;text-align:center}
.titulo-seccion--centro p{margin-inline:auto}
.saltar{position:absolute;left:1rem;top:-5rem;z-index:80;padding:.75rem 1rem;background:var(--superficie);color:var(--texto);border-radius:var(--radio-chico);font-weight:700}
.saltar:focus{top:1rem}
.oculto{display:none!important}
.solo-lectores{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}

/* ---------- Botones ---------- */
.boton{display:inline-flex;align-items:center;justify-content:center;gap:.6em;min-height:48px;padding:.78em 1.5em;border:1.5px solid var(--boton);border-radius:var(--radio-boton);background:var(--boton);color:var(--sobre-boton);font-family:var(--fuente-texto);font-size:1rem;font-weight:700;line-height:1.2;text-align:center;text-decoration:none;cursor:pointer;transition:transform .3s var(--salida),box-shadow .3s var(--salida),background-color .2s,border-color .2s}
.boton:hover{transform:translateY(-2px);box-shadow:0 12px 24px -14px color-mix(in srgb,var(--boton) 70%,#000)}
.boton:active{transform:translateY(0) scale(.98);box-shadow:none}
.boton:disabled{opacity:.55;pointer-events:none}
.boton--borde{background:transparent;color:var(--texto);border-color:color-mix(in srgb,var(--texto) 38%,transparent)}
.boton--borde:hover{border-color:var(--texto);background:color-mix(in srgb,var(--texto) 7%,transparent);box-shadow:none}
.boton--chico{min-height:44px;padding:.55em 1.1em;font-size:.92rem}
.boton svg{width:1.2em;height:1.2em;flex:none}
.acciones{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:2rem}

/* ---------- Cabecera y menú ---------- */
.cabecera{position:sticky;top:0;z-index:30;background:var(--fondo);color:var(--texto);border-bottom:1px solid transparent;transition:border-color .2s,box-shadow .3s var(--salida)}
.cabecera.desplazada{border-bottom-color:var(--borde);box-shadow:0 12px 30px -24px rgb(0 0 0/.5)}
.cabecera__fila{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:4.5rem;position:relative}
.marca{display:inline-flex;align-items:center;gap:.65rem;min-width:0;color:var(--texto);text-decoration:none;font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:1.3rem;line-height:1.1;letter-spacing:-.01em}
.marca__logo{flex:none;width:auto;height:2.6rem;max-width:7rem;object-fit:contain;border-radius:var(--radio-chico)}
.marca__signo{flex:none;display:grid;place-items:center;width:2.35rem;height:2.35rem;border-radius:var(--radio-chico);background:var(--primario);color:var(--sobre-primario);font-size:1.15rem;line-height:1}
.marca__texto{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.menu{display:flex;align-items:center;gap:clamp(1rem,2.4vw,2.25rem)}
.menu ul{display:flex;align-items:center;gap:clamp(.9rem,1.9vw,1.75rem)}
.menu ul a{display:block;padding:.35rem 0;color:var(--texto);font-weight:500;font-size:.98rem;text-decoration:none;white-space:nowrap;background:linear-gradient(var(--tinta-primario) 0 0) 0 100%/0 2px no-repeat;transition:background-size .35s var(--salida)}
.menu ul a:hover,.menu ul a[aria-current="true"]{background-size:100% 2px}
.menu .boton{white-space:nowrap}
.menu-boton{display:none;flex:none;place-items:center;width:46px;height:46px;border:1px solid var(--borde);border-radius:var(--radio-chico);background:transparent;color:var(--texto);cursor:pointer}
.menu-boton__barras,.menu-boton__barras::before,.menu-boton__barras::after{display:block;width:20px;height:2px;border-radius:2px;background:currentColor;transition:transform .3s var(--salida),background-color .2s}
.menu-boton__barras{position:relative}
.menu-boton__barras::before,.menu-boton__barras::after{content:"";position:absolute;left:0}
.menu-boton__barras::before{top:-6px}
.menu-boton__barras::after{top:6px}
.menu-boton[aria-expanded="true"] .menu-boton__barras{background:transparent}
.menu-boton[aria-expanded="true"] .menu-boton__barras::before{transform:translateY(6px) rotate(45deg)}
.menu-boton[aria-expanded="true"] .menu-boton__barras::after{transform:translateY(-6px) rotate(-45deg)}
@media (max-width:1020px){
  .js .menu-boton{display:grid}
  .js .menu{position:absolute;top:100%;left:calc(-1*var(--margen));right:calc(-1*var(--margen));flex-direction:column;align-items:stretch;gap:1rem;max-height:calc(100dvh - 4.5rem);overflow:auto;padding:.5rem var(--margen) 1.5rem;background:var(--fondo);border-bottom:1px solid var(--borde);box-shadow:0 28px 40px -30px rgb(0 0 0/.55);visibility:hidden;opacity:0;transform:translateY(-10px);transition:opacity .25s var(--salida),transform .35s var(--salida),visibility 0s linear .25s}
  .js .menu.abierto{visibility:visible;opacity:1;transform:none;transition-delay:0s}
  .js .menu ul{flex-direction:column;align-items:stretch;gap:0}
  .js .menu ul a{padding:.9rem 0;font-size:1.15rem;border-bottom:1px solid var(--borde);background:none}
  .js .menu ul a[aria-current="true"]{color:var(--tinta-primario)}
  html:not(.js) .cabecera__fila{flex-wrap:wrap;padding-block:.75rem}
  html:not(.js) .menu,html:not(.js) .menu ul{flex-wrap:wrap;gap:.75rem}
}

/* ---------- Portada ---------- */
.portada{position:relative;background:var(--fondo);color:var(--texto)}
.portada__contenido{position:relative}
.portada__texto{margin-top:1.25rem;font-size:clamp(1.08rem,1rem + .45vw,1.35rem);color:var(--texto-suave);max-width:54ch}
.portada__datos{display:flex;flex-wrap:wrap;gap:.6rem 1.75rem;margin-top:2.25rem;font-size:.95rem;color:var(--texto-suave)}
.portada__datos li{display:inline-flex;align-items:center;gap:.5rem}
.portada__datos svg{flex:none;width:1.15rem;height:1.15rem;color:var(--tinta-primario)}
.portada--foto{--fondo:#110e0b;--texto:#ffffff;--tinta-primario:#ffffff;display:flex;align-items:flex-end;min-height:min(86svh,780px);isolation:isolate;overflow:hidden}
.portada--foto .portada__fondo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
.portada--foto::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgb(10 8 6/.35) 0%,rgb(10 8 6/.55) 45%,rgb(10 8 6/.84) 100%)}
.portada--foto .portada__contenido{padding-block:clamp(5rem,14vh,9rem) clamp(3rem,8vh,5.5rem)}
.portada--foto h1{max-width:16ch;text-shadow:0 2px 30px rgb(0 0 0/.35)}
.portada--foto .portada__datos svg{color:#fff}
.portada--foto .boton--borde{border-color:rgb(255 255 255/.65);color:#fff}
.portada--dividida{padding-block:clamp(2.5rem,6vw,5.5rem) var(--seccion)}
.portada__rejilla{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:clamp(2rem,5vw,5rem);align-items:center}
.portada__imagen{position:relative;margin:0}
.portada__imagen img{width:100%;aspect-ratio:4/5;max-height:78svh;object-fit:cover;border-radius:calc(var(--radio)*1.4);background:var(--tinte)}
.portada--centrada{text-align:center;padding-block:clamp(4rem,10vw,8rem) var(--seccion);background-color:var(--fondo-suave)}
.portada--centrada h1{max-width:18ch;margin-inline:auto}
.portada--centrada .portada__texto{margin-inline:auto}
.portada--centrada .acciones,.portada--centrada .portada__datos{justify-content:center}
.portada--panoramica{padding-bottom:clamp(2rem,4vw,3.5rem)}
.portada__panoramica{margin-top:clamp(2.5rem,6vw,4.5rem)}
.portada__panoramica img{width:100%;aspect-ratio:21/9;object-fit:cover;border-radius:calc(var(--radio)*1.4);background:var(--tinte)}
@media (max-width:860px){
  .portada__rejilla{grid-template-columns:minmax(0,1fr)}
  .portada__imagen img{aspect-ratio:4/3;max-height:none}
  .portada__panoramica img{aspect-ratio:4/3}
}
/* Entrada de la portada: un solo momento, desde el texto ya visible si algo falla */
@keyframes entrar{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes abrirse{from{clip-path:inset(8% 8% 8% 8% round var(--radio));transform:scale(1.04)}to{clip-path:inset(0 0 0 0 round var(--radio));transform:none}}
.portada__contenido>*{animation:entrar .9s var(--salida) both}
.portada__contenido>*:nth-child(2){animation-delay:.08s}
.portada__contenido>*:nth-child(3){animation-delay:.16s}
.portada__contenido>*:nth-child(4){animation-delay:.24s}
.portada__imagen img{animation:abrirse 1.2s var(--salida) both}

/* ---------- Rejillas y tarjetas ---------- */
.rejilla{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:clamp(1rem,2.2vw,1.75rem)}
.rejilla--2{grid-template-columns:repeat(2,minmax(0,1fr))}
.rejilla--3{grid-template-columns:repeat(3,minmax(0,1fr))}
.rejilla--4{grid-template-columns:repeat(4,minmax(0,1fr))}
@media (max-width:1020px){.rejilla--3,.rejilla--4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:620px){.rejilla--2,.rejilla--3,.rejilla--4{grid-template-columns:minmax(0,1fr)}}
.tarjeta{position:relative;display:flex;flex-direction:column;min-width:0;overflow:hidden;background:var(--superficie);border:1px solid var(--borde);border-radius:var(--radio);transition:transform .4s var(--salida),box-shadow .4s var(--salida)}
.tarjeta:hover{transform:translateY(-4px);box-shadow:var(--sombra)}
.tarjeta__foto{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:var(--tinte)}
.tarjeta__cuerpo{display:flex;flex:1;flex-direction:column;gap:.5rem;padding:1.3rem 1.4rem 1.45rem}
.tarjeta__cuerpo>p{color:var(--texto-suave)}
.tarjeta__icono{display:grid;place-items:center;width:3rem;height:3rem;margin-bottom:.5rem;border-radius:var(--radio-chico);background:var(--tinte);color:var(--tinta-primario)}
.tarjeta__icono svg{width:1.6rem;height:1.6rem}
.tarjeta__pie{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem;margin-top:auto;padding-top:.85rem}
.precio{font-weight:700;font-variant-numeric:tabular-nums;color:var(--tinta-primario);white-space:nowrap}
.etiqueta{align-self:flex-start;padding:.2rem .65rem;border-radius:999px;background:var(--tinte);color:var(--texto);font-size:.8rem;font-weight:700}
.etiqueta--foto{position:absolute;top:.75rem;left:.75rem;background:var(--superficie);box-shadow:0 6px 16px -8px rgb(0 0 0/.45)}
.filtros{display:flex;flex-wrap:wrap;gap:.6rem;margin-bottom:2rem}
.filtro{min-height:44px;padding:.5rem 1.15rem;border:1.5px solid var(--borde);border-radius:999px;background:transparent;color:var(--texto);font-family:var(--fuente-texto);font-size:.95rem;font-weight:600;cursor:pointer;transition:background-color .2s,color .2s,border-color .2s}
.filtro:hover{border-color:var(--texto)}
.filtro[aria-pressed="true"]{background:var(--texto);border-color:var(--texto);color:var(--fondo)}

/* ---------- Carta de precios (menús y servicios) ---------- */
.carta{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr));gap:clamp(2rem,5vw,4.5rem)}
.carta__grupo h3{padding-bottom:.7rem;margin-bottom:.25rem;border-bottom:1.5px solid var(--borde)}
.carta__plato{padding:1.05rem 0;border-bottom:1px solid var(--borde)}
.carta__plato:last-child{border-bottom:0}
.carta__linea{display:flex;align-items:baseline;gap:.75rem}
.carta__linea h4{min-width:0;font-family:var(--fuente-texto);font-weight:700;letter-spacing:0}
.carta__puntos{flex:1;min-width:1.5rem;border-bottom:2px dotted color-mix(in srgb,var(--texto) 25%,transparent);transform:translateY(-.3rem)}
.carta__plato p{margin-top:.2rem;color:var(--texto-suave);font-size:.95rem}
.carta__plato .boton{margin-top:.7rem}
.carta__grupo:only-child ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr));column-gap:clamp(2rem,5vw,4.5rem)}

/* ---------- Filas alternadas ---------- */
.filas{display:grid;gap:clamp(3rem,7vw,6rem)}
.fila{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(1.5rem,5vw,5rem);align-items:center}
.fila:nth-child(even) .fila__foto{order:2}
.fila__foto img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:var(--radio);background:var(--tinte)}
.fila__texto{display:flex;flex-direction:column;align-items:flex-start;gap:.85rem}
.fila__texto p{color:var(--texto-suave)}
.fila__texto .precio{font-size:1.2rem}
@media (max-width:760px){.fila{grid-template-columns:minmax(0,1fr)}.fila:nth-child(even) .fila__foto{order:0}}

/* ---------- Rasgos (lista con iconos) ---------- */
.rasgos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(2rem,5vw,4.5rem)}
.rasgo{display:flex;gap:1.15rem;padding:1.6rem 0;border-top:1px solid var(--borde)}
.rasgo__icono{flex:none;display:grid;place-items:center;width:3rem;height:3rem;border-radius:var(--radio-chico);background:var(--tinte);color:var(--tinta-primario)}
.rasgo__icono svg{width:1.55rem;height:1.55rem}
.rasgo h3{font-size:1.2rem;margin-bottom:.35rem}
.rasgo p{color:var(--texto-suave)}
.rasgo .precio{display:inline-block;margin-top:.4rem}
@media (max-width:760px){.rasgos{grid-template-columns:minmax(0,1fr)}}

/* ---------- Pasos (orden real) ---------- */
.pasos{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:clamp(1.5rem,3vw,2.5rem);counter-reset:paso}
.paso{counter-increment:paso;position:relative;padding-top:4.4rem}
.paso::before{content:counter(paso);position:absolute;top:0;left:0;display:grid;place-items:center;width:3.1rem;height:3.1rem;border-radius:50%;background:var(--boton);color:var(--sobre-boton);font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:1.25rem;line-height:1}
.paso::after{content:"";position:absolute;top:1.55rem;left:4.1rem;right:-1rem;height:1px;background:var(--borde)}
.paso:last-child::after{display:none}
.paso h3{margin-bottom:.45rem}
.paso p{color:var(--texto-suave)}
@media (max-width:860px){
  .pasos{grid-template-columns:minmax(0,1fr)}
  .paso{min-height:3.1rem;padding:0 0 .5rem 4.4rem}
  .paso::after{top:3.6rem;bottom:-1rem;left:1.55rem;right:auto;width:1px;height:auto}
}

/* ---------- Sobre nosotros ---------- */
.dividida{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(2rem,6vw,5.5rem);align-items:center}
.dividida__foto img{width:100%;aspect-ratio:5/6;object-fit:cover;border-radius:var(--radio);background:var(--tinte)}
.dividida__texto h2{margin-bottom:1.25rem}
.dividida__texto>p{color:var(--texto-suave)}
.dividida--texto{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);align-items:start}
.dividida--texto .dividida__texto>h2{margin-bottom:0}
.dividida--texto .puntos:first-child{margin-top:0}
.puntos{display:grid;gap:.8rem;margin-top:1.75rem}
.puntos li{display:flex;gap:.75rem;align-items:flex-start}
.puntos svg{flex:none;width:1.35rem;height:1.35rem;margin-top:.15rem;color:var(--tinta-primario)}
.cifras{display:flex;flex-wrap:wrap;gap:1.5rem 3.5rem;margin-top:2.25rem;padding-top:1.75rem;border-top:1px solid var(--borde)}
.cifras strong{display:block;font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:clamp(1.8rem,3vw,2.6rem);line-height:1.1;font-variant-numeric:tabular-nums}
.cifras span{color:var(--texto-suave);font-size:.93rem}
@media (max-width:800px){.dividida,.dividida--texto{grid-template-columns:minmax(0,1fr)}.dividida__foto img{aspect-ratio:4/3}}

/* ---------- Galería y ampliación ---------- */
.galeria{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:clamp(9rem,18vw,15rem);grid-auto-flow:dense;gap:clamp(.5rem,1vw,.85rem)}
.galeria__foto{display:block;width:100%;height:100%;padding:0;border:0;overflow:hidden;border-radius:var(--radio-chico);background:var(--tinte);cursor:zoom-in}
.galeria__foto img{width:100%;height:100%;object-fit:cover;transition:transform .7s var(--salida)}
.galeria__foto:hover img{transform:scale(1.06)}
.galeria__foto:nth-child(6n+1){grid-column:span 2;grid-row:span 2}
.galeria__foto:nth-child(6n+4){grid-column:span 2}
.galeria--pocas{grid-template-columns:repeat(var(--n,3),minmax(0,1fr));grid-auto-rows:auto}
.galeria--pocas .galeria__foto{grid-column:auto;grid-row:auto;height:auto}
.galeria--pocas .galeria__foto img{height:auto;aspect-ratio:4/5}
@media (max-width:760px){
  .galeria{grid-template-columns:repeat(2,minmax(0,1fr))}
  .galeria--pocas{grid-template-columns:repeat(2,minmax(0,1fr))}
  .galeria--pocas .galeria__foto:first-child:nth-last-child(odd){grid-column:1/-1}
  .galeria--pocas .galeria__foto:first-child:nth-last-child(odd) img{aspect-ratio:4/3}
}
.lightbox{max-width:100vw;max-height:100dvh;padding:0;border:0;background:transparent}
.lightbox::backdrop{background:rgb(8 6 5/.9)}
.lightbox img{max-width:92vw;max-height:84dvh;border-radius:var(--radio-chico)}
.lightbox button{position:fixed;display:grid;place-items:center;width:3rem;height:3rem;border:0;border-radius:50%;background:rgb(255 255 255/.94);color:#161412;cursor:pointer}
.lightbox button svg{width:1.4rem;height:1.4rem}
.lightbox__cerrar{top:1rem;right:1rem}
.lightbox__ant{left:1rem;top:50%;transform:translateY(-50%) rotate(180deg)}
.lightbox__sig{right:1rem;top:50%;transform:translateY(-50%)}

/* ---------- Opiniones ---------- */
.opiniones{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(1.25rem,3vw,2rem)}
.opinion{display:flex;flex-direction:column;gap:1.1rem;padding:1.85rem;background:var(--superficie);border:1px solid var(--borde);border-radius:var(--radio)}
.opinion blockquote p{font-size:1.08rem}
.opinion figcaption{display:flex;align-items:center;gap:.85rem;margin-top:auto}
.opinion__inicial{display:grid;flex:none;place-items:center;width:2.8rem;height:2.8rem;border-radius:50%;background:var(--tinte);color:var(--tinta-primario);font-weight:700}
.opinion figcaption b{display:block}
.opinion figcaption small{color:var(--texto-suave);font-size:.9rem}
.opinion--grande{grid-column:1/-1;padding:clamp(2rem,5vw,3.5rem)}
.opinion--grande blockquote p{max-width:34ch;font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:clamp(1.45rem,1.1rem + 1.4vw,2.2rem);line-height:1.3;text-wrap:balance}
.opiniones--una .opinion{align-items:center;text-align:center}
.opiniones--una blockquote p{margin-inline:auto}
.nota-ejemplo{margin:1.5rem auto 0;color:var(--texto-suave);font-size:.86rem;text-align:center}
@media (max-width:760px){.opiniones{grid-template-columns:minmax(0,1fr)}}

/* ---------- Preguntas frecuentes ---------- */
.preguntas-rejilla{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(2rem,6vw,5rem);align-items:start}
.preguntas-rejilla .titulo-seccion{margin-bottom:0}
.preguntas details{border-bottom:1px solid var(--borde)}
.preguntas details:first-child{border-top:1px solid var(--borde)}
.preguntas summary{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:3.5rem;padding:1.1rem 0;font-weight:700;cursor:pointer;list-style:none}
.preguntas summary::-webkit-details-marker{display:none}
.preguntas summary::after{content:"";flex:none;width:.65rem;height:.65rem;margin-right:.35rem;border-right:2px solid var(--tinta-primario);border-bottom:2px solid var(--tinta-primario);transform:rotate(45deg);transition:transform .35s var(--salida)}
.preguntas details[open] summary::after{transform:translateY(.25rem) rotate(-135deg)}
.preguntas details p{padding-bottom:1.35rem;color:var(--texto-suave)}
@media (max-width:860px){.preguntas-rejilla{grid-template-columns:minmax(0,1fr)}}

/* ---------- Planes ---------- */
.planes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:1.25rem;align-items:stretch}
.planes--1{max-width:26rem;margin-inline:auto}
.planes--2{max-width:50rem;margin-inline:auto}
.plan{display:flex;flex-direction:column;gap:1.25rem;padding:2rem 1.75rem;background:var(--superficie);border:1px solid var(--borde);border-radius:var(--radio)}
.plan--destacado{border:2px solid var(--primario);box-shadow:var(--sombra)}
.plan__nombre{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem}
.insignia{padding:.2rem .7rem;border-radius:999px;background:var(--primario);color:var(--sobre-primario);font-family:var(--fuente-texto);font-size:.78rem;font-weight:700;letter-spacing:0;text-transform:none}
.plan__precio strong{font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:clamp(2rem,3.4vw,2.75rem);line-height:1;font-variant-numeric:tabular-nums}
.plan__precio span{margin-left:.3rem;color:var(--texto-suave)}
.plan__incluye{display:grid;gap:.65rem}
.plan__incluye li{display:flex;gap:.65rem}
.plan__incluye svg{flex:none;width:1.25rem;height:1.25rem;margin-top:.2rem;color:var(--tinta-primario)}
.plan .boton{margin-top:auto}

/* ---------- Horario y ubicación ---------- */
.ubicacion{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(2rem,5vw,4.5rem);align-items:center}
.ubicacion .titulo-seccion{margin-bottom:1.75rem}
.horario div{display:flex;justify-content:space-between;gap:1rem;padding:.9rem 0;border-bottom:1px solid var(--borde)}
.horario dt{font-weight:600}
.horario dd{text-align:right;font-variant-numeric:tabular-nums}
.abierto{display:inline-flex;align-items:center;gap:.5rem;margin-bottom:1rem;padding:.35rem .85rem;border-radius:999px;background:color-mix(in srgb,#1b9a55 18%,var(--fondo));color:var(--texto);font-size:.9rem;font-weight:700}
.abierto::before{content:"";width:.55rem;height:.55rem;border-radius:50%;background:#1b9a55}
.abierto--cerrado{background:color-mix(in srgb,#c2452d 16%,var(--fondo))}
.abierto--cerrado::before{background:#c2452d}
.direccion{display:flex;gap:.75rem;align-items:flex-start;margin-block:1.5rem}
.direccion svg{flex:none;width:1.35rem;height:1.35rem;margin-top:.2rem;color:var(--tinta-primario)}
.mapa{position:relative;display:grid;place-items:center;aspect-ratio:4/3;overflow:hidden;border-radius:var(--radio);background:var(--tinte)}
.mapa__calles{position:absolute;inset:0;width:100%;height:100%;color:color-mix(in srgb,var(--texto) 16%,transparent)}
.mapa__pin{position:relative;display:grid;justify-items:center;gap:.7rem;max-width:80%;padding:1.4rem 1.6rem;border-radius:var(--radio);background:var(--superficie);box-shadow:var(--sombra);text-align:center}
.mapa__pin>svg{width:2rem;height:2rem;color:var(--tinta-primario)}
@media (max-width:860px){.ubicacion{grid-template-columns:minmax(0,1fr)}}

/* ---------- Llamada a la acción ---------- */
.llamada{text-align:center}
.llamada h2{max-width:22ch;margin-inline:auto}
.llamada p{max-width:52ch;margin:1.1rem auto 0;color:var(--texto-suave)}
.llamada .acciones{justify-content:center}

/* ---------- Contacto y formulario ---------- */
.contacto{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(2rem,6vw,5rem);align-items:start}
.contacto .titulo-seccion{margin-bottom:0}
.contacto__lista{display:grid;gap:1.1rem;margin-top:2rem}
.contacto__lista li{display:flex;gap:.9rem;align-items:flex-start;overflow-wrap:anywhere}
.contacto__lista svg{flex:none;width:1.35rem;height:1.35rem;margin-top:.2rem;color:var(--tinta-primario)}
.formulario{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;padding:clamp(1.35rem,3.5vw,2.5rem);background:var(--superficie);border:1px solid var(--borde);border-radius:var(--radio);box-shadow:var(--sombra)}
.campo{display:flex;flex-direction:column;gap:.4rem;min-width:0;font-size:.93rem;font-weight:600}
.campo--ancho{grid-column:1/-1}
.campo input,.campo select,.campo textarea{width:100%;min-height:48px;padding:.72rem .9rem;border:1.5px solid color-mix(in srgb,var(--texto) 24%,transparent);border-radius:var(--radio-chico);background:var(--fondo);color:var(--texto);font-family:var(--fuente-texto);font-size:1rem;font-weight:400}
.campo textarea{min-height:7.5rem;resize:vertical}
.campo input:focus,.campo select:focus,.campo textarea:focus{outline:3px solid color-mix(in srgb,var(--primario) 40%,transparent);outline-offset:0;border-color:var(--primario)}
.campo--error input,.campo--error select,.campo--error textarea{border-color:#d2452b}
.campo__error{color:color-mix(in srgb,#d2452b 70%,var(--texto));font-size:.86rem}
.formulario .boton,.formulario__estado{grid-column:1/-1}
.formulario__estado{font-weight:600}
.formulario__estado:empty{display:none}
@media (max-width:860px){.contacto{grid-template-columns:minmax(0,1fr)}}
@media (max-width:540px){.formulario{grid-template-columns:minmax(0,1fr)}}

/* ---------- Pie de página ---------- */
.pie{--fondo:var(--oscuro);--texto:var(--sobre-oscuro);--tinta-primario:var(--tinta-oscura);background:var(--fondo);color:var(--texto);padding-block:clamp(3rem,6vw,5rem) 6rem}
.pie a{color:var(--texto);text-decoration:none}
.pie a:hover{text-decoration:underline}
.pie__rejilla{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:2.5rem}
.pie__lema{margin-top:1rem;color:var(--texto-suave);max-width:34ch}
.pie h2{margin-bottom:1rem;font-family:var(--fuente-texto);font-size:.95rem;font-weight:700;letter-spacing:0;text-transform:none}
.pie li{margin-bottom:.55rem;color:var(--texto-suave);overflow-wrap:anywhere}
.pie__base{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;margin-top:3rem;padding-top:1.5rem;border-top:1px solid var(--borde);color:var(--texto-suave);font-size:.9rem}
.pie__subir{display:inline-flex;align-items:center;gap:.4rem;min-height:44px}
.pie__subir svg{width:1.1rem;height:1.1rem}
@media (max-width:760px){.pie__rejilla{grid-template-columns:minmax(0,1fr)}}

/* ---------- Botones flotantes y carrito ---------- */
.flotantes{position:fixed;right:clamp(.85rem,3vw,1.5rem);bottom:clamp(.85rem,3vw,1.5rem);z-index:40;display:flex;flex-direction:column;align-items:flex-end;gap:.7rem}
.flotante{position:relative;display:grid;place-items:center;width:3.6rem;height:3.6rem;border:0;border-radius:50%;box-shadow:0 14px 30px -12px rgb(0 0 0/.5);cursor:pointer;transition:transform .3s var(--salida)}
.flotante:hover{transform:translateY(-3px)}
.flotante svg{width:1.75rem;height:1.75rem}
.flotante--whatsapp{background:#0f7a5f;color:#fff}
.flotante--carrito{background:var(--primario);color:var(--sobre-primario)}
.flotante__cuenta{position:absolute;top:-.25rem;right:-.25rem;min-width:1.5rem;height:1.5rem;padding:0 .3rem;border-radius:999px;background:var(--texto);color:var(--fondo);font-size:.8rem;font-weight:700;line-height:1.5rem;text-align:center}
.velo{position:fixed;inset:0;z-index:45;background:rgb(0 0 0/.5);opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s linear .3s}
.velo.abierto{opacity:1;visibility:visible;transition-delay:0s}
.carrito{position:fixed;top:0;right:0;bottom:0;z-index:50;display:flex;flex-direction:column;width:min(25rem,100%);background:var(--fondo);color:var(--texto);box-shadow:-30px 0 60px -40px rgb(0 0 0/.6);transform:translateX(105%);visibility:hidden;transition:transform .45s var(--salida),visibility 0s linear .45s}
.carrito.abierto{transform:none;visibility:visible;transition-delay:0s}
.carrito__cabeza{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1rem 1.25rem;border-bottom:1px solid var(--borde)}
.carrito__cabeza button{display:grid;place-items:center;width:2.75rem;height:2.75rem;border:0;border-radius:var(--radio-chico);background:transparent;color:var(--texto);cursor:pointer}
.carrito__cabeza svg{width:1.4rem;height:1.4rem}
.carrito__lista{flex:1;overflow:auto;padding:0 1.25rem}
.carrito__item{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1rem 0;border-bottom:1px solid var(--borde)}
.carrito__item b{display:block}
.carrito__item small{color:var(--texto-suave)}
.cantidad{display:inline-flex;align-items:center;gap:.4rem}
.cantidad button{width:2.5rem;height:2.5rem;border:1px solid var(--borde);border-radius:var(--radio-chico);background:var(--superficie);color:var(--texto);font-size:1.15rem;cursor:pointer}
.cantidad output{min-width:1.75rem;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}
.carrito__vacio{padding:2.5rem 0;color:var(--texto-suave);text-align:center}
.carrito__pie{display:grid;gap:.75rem;padding:1.1rem 1.25rem 1.35rem;border-top:1px solid var(--borde)}
.carrito__total{display:flex;justify-content:space-between;font-size:1.15rem;font-weight:700;font-variant-numeric:tabular-nums}

/* ---------- Movimiento reducido e impresión ---------- */
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  *,*::before,*::after{animation:none!important;transition:none!important}
}
@media print{
  .cabecera,.flotantes,.carrito,.velo,.filtros{display:none!important}
  .portada__contenido>*,.portada__imagen img{animation:none}
}
`;

/* ---------- Comportamiento ---------- */
export const KIT_JS = String.raw`/* Comportamiento del sitio (kit de XIOM.IA): menú del celular, formulario a WhatsApp, carrito, filtros, galería y horario.
   Cada parte revisa que existan sus elementos y si una falla, las demás siguen. */
(function () {
  'use strict';
  var doc = document, raiz = doc.documentElement, body = doc.body;
  raiz.classList.add('js');
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function parte(nombre, fn) { try { fn(); } catch (e) { console.error('La parte «' + nombre + '» falló:', e); } }
  function nuevo(etiqueta, clase, texto) { var e = doc.createElement(etiqueta); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; }
  var negocio = body.getAttribute('data-negocio') || doc.title;
  var whatsapp = body.getAttribute('data-whatsapp') || '';
  var ICONOS = {
    carrito: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5h2.5l2 10.5h10l2.5-7.5H6.5"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  parte('menú', function () {
    var boton = $('.menu-boton'), menu = $('.menu');
    if (!boton || !menu) return;
    var voz = $('.solo-lectores', boton);
    function abrir(si) {
      menu.classList.toggle('abierto', si);
      boton.setAttribute('aria-expanded', si ? 'true' : 'false');
      if (voz) voz.textContent = si ? 'Cerrar menú' : 'Abrir menú';
    }
    boton.addEventListener('click', function () { abrir(boton.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrir(false); boton.focus(); } });
    doc.addEventListener('click', function (e) { if (menu.classList.contains('abierto') && !e.target.closest('.cabecera')) abrir(false); });
  });

  parte('cabecera', function () {
    var c = $('.cabecera'); if (!c) return;
    function ver() { c.classList.toggle('desplazada', window.scrollY > 8); }
    addEventListener('scroll', ver, { passive: true }); ver();
  });

  parte('enlace activo', function () {
    var enlaces = $$('.menu ul a[href^="#"]');
    if (!enlaces.length || !('IntersectionObserver' in window)) return;
    var mapa = {};
    enlaces.forEach(function (a) { var s = doc.getElementById(a.getAttribute('href').slice(1)); if (s) mapa[s.id] = a; });
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (x) {
        if (!x.isIntersecting) return;
        enlaces.forEach(function (a) { a.removeAttribute('aria-current'); });
        if (mapa[x.target.id]) mapa[x.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('main > section[id]').forEach(function (s) { obs.observe(s); });
  });

  parte('formularios', function () {
    $$('form[data-whatsapp]').forEach(function (f) {
      f.setAttribute('novalidate', '');
      var estado = $('.formulario__estado', f);
      function nombreDe(c) { var l = c.closest('.campo'), t = l && $('.campo__nombre', l); return t ? t.textContent.trim() : c.name; }
      function revisar(c) {
        var l = c.closest('.campo'); if (!l) return true;
        var v = c.value.trim(), msg = '';
        if (c.required && !v) msg = 'Falta este dato.';
        else if (c.type === 'tel' && v && v.replace(/\D/g, '').length < 10) msg = 'El teléfono lleva 10 números, como 809-555-1234.';
        else if (c.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) msg = 'Revisa el correo, como nombre@correo.com.';
        var e = $('.campo__error', l);
        if (msg && !e) { e = nuevo('span', 'campo__error'); l.appendChild(e); }
        if (e) e.textContent = msg;
        l.classList.toggle('campo--error', !!msg);
        c.setAttribute('aria-invalid', msg ? 'true' : 'false');
        return !msg;
      }
      f.addEventListener('input', function (ev) { var l = ev.target.closest('.campo'); if (l && l.classList.contains('campo--error')) revisar(ev.target); });
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var campos = $$('input,select,textarea', f);
        var malos = campos.filter(function (c) { return !revisar(c); });
        if (malos.length) { malos[0].focus(); if (estado) estado.textContent = ''; return; }
        var lineas = ['Hola ' + negocio + '. ' + (f.getAttribute('data-asunto') || 'Quiero más información') + ':'];
        campos.forEach(function (c) { if (c.value.trim()) lineas.push('• ' + nombreDe(c) + ': ' + c.value.trim()); });
        var url = 'https://wa.me/' + (f.getAttribute('data-whatsapp') || whatsapp) + '?text=' + encodeURIComponent(lineas.join('\n'));
        var w = window.open(url, '_blank'); if (w) w.opener = null;
        if (estado) {
          estado.textContent = 'Tu mensaje está listo en WhatsApp. ';
          var a = nuevo('a', '', 'Si no se abrió, tócalo aquí.'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
          estado.appendChild(a);
        }
      });
    });
  });

  parte('carrito', function () {
    var botones = $$('[data-agregar]'); if (!botones.length) return;
    var clave = 'carrito:' + negocio, items = {};
    try { items = JSON.parse(localStorage.getItem(clave) || '{}') || {}; } catch (e) { items = {}; }
    function numero(p) { var n = parseFloat(String(p).replace(/[^0-9.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '')); return isNaN(n) ? 0 : n; }
    function dinero(n) { return 'RD$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }); }
    var velo = nuevo('div', 'velo'), caja = nuevo('aside', 'carrito');
    caja.setAttribute('aria-label', 'Tu pedido');
    var cabeza = nuevo('div', 'carrito__cabeza'), titulo = nuevo('h3', '', 'Tu pedido'), x = nuevo('button');
    x.type = 'button'; x.setAttribute('aria-label', 'Cerrar el pedido'); x.innerHTML = ICONOS.cerrar; cabeza.append(titulo, x);
    var lista = nuevo('div', 'carrito__lista'), pie = nuevo('div', 'carrito__pie');
    var total = nuevo('div', 'carrito__total'), pedir = nuevo('button', 'boton', 'Pedir por WhatsApp'), vaciar = nuevo('button', 'boton boton--borde boton--chico', 'Vaciar');
    pedir.type = 'button'; vaciar.type = 'button'; pie.append(total, pedir, vaciar); caja.append(cabeza, lista, pie);
    var flotantes = $('.flotantes'); if (!flotantes) { flotantes = nuevo('div', 'flotantes'); body.appendChild(flotantes); }
    var fab = nuevo('button', 'flotante flotante--carrito'), cuenta = nuevo('span', 'flotante__cuenta', '0');
    fab.type = 'button'; fab.setAttribute('aria-label', 'Ver tu pedido'); fab.innerHTML = ICONOS.carrito; fab.appendChild(cuenta); flotantes.prepend(fab);
    body.append(velo, caja);
    function ver(si) { caja.classList.toggle('abierto', si); velo.classList.toggle('abierto', si); if (si) x.focus(); }
    function guardar() { try { localStorage.setItem(clave, JSON.stringify(items)); } catch (e) {} }
    function pintar() {
      var nombres = Object.keys(items), suma = 0, n = 0;
      lista.textContent = '';
      nombres.forEach(function (k) {
        var it = items[k]; suma += numero(it.precio) * it.cant; n += it.cant;
        var fila = nuevo('div', 'carrito__item'), datos = nuevo('div'), c = nuevo('div', 'cantidad');
        datos.append(nuevo('b', '', k), nuevo('small', '', it.precio || ''));
        var menos = nuevo('button', '', '−'), num = nuevo('output', '', String(it.cant)), mas = nuevo('button', '', '+');
        menos.type = mas.type = 'button'; menos.setAttribute('aria-label', 'Quitar uno de ' + k); mas.setAttribute('aria-label', 'Sumar uno de ' + k);
        menos.onclick = function () { it.cant--; if (it.cant <= 0) delete items[k]; guardar(); pintar(); };
        mas.onclick = function () { it.cant++; guardar(); pintar(); };
        c.append(menos, num, mas); fila.append(datos, c); lista.appendChild(fila);
      });
      if (!nombres.length) lista.appendChild(nuevo('p', 'carrito__vacio', 'Todavía no has agregado nada.'));
      cuenta.textContent = String(n); cuenta.hidden = !n;
      total.textContent = ''; total.append(nuevo('span', '', 'Total'), nuevo('span', '', suma ? dinero(suma) : '—'));
      pedir.disabled = !n;
    }
    botones.forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.closest('[data-producto]') || b;
        var nombre = p.getAttribute('data-producto') || b.getAttribute('data-agregar'); if (!nombre) return;
        var it = items[nombre] || { precio: p.getAttribute('data-precio') || '', cant: 0 };
        it.cant++; items[nombre] = it; guardar(); pintar();
        var antes = b.getAttribute('data-texto') || b.textContent; b.setAttribute('data-texto', antes); b.textContent = 'Agregado';
        setTimeout(function () { b.textContent = antes; }, 1100);
      });
    });
    fab.addEventListener('click', function () { ver(true); });
    x.addEventListener('click', function () { ver(false); fab.focus(); });
    velo.addEventListener('click', function () { ver(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && caja.classList.contains('abierto')) ver(false); });
    vaciar.addEventListener('click', function () { items = {}; guardar(); pintar(); });
    pedir.addEventListener('click', function () {
      var suma = 0, lineas = ['Hola ' + negocio + ', quiero pedir:'];
      Object.keys(items).forEach(function (k) { var it = items[k]; suma += numero(it.precio) * it.cant; lineas.push('• ' + it.cant + ' × ' + k + (it.precio ? ' (' + it.precio + ')' : '')); });
      if (suma) lineas.push('Total: ' + dinero(suma));
      var w = window.open('https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(lineas.join('\n')), '_blank'); if (w) w.opener = null;
    });
    pintar();
  });

  parte('filtros', function () {
    $$('[data-filtros]').forEach(function (grupo) {
      var zona = doc.getElementById(grupo.getAttribute('data-filtros')) || grupo.parentElement;
      grupo.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-filtro]'); if (!b) return;
        var f = b.getAttribute('data-filtro');
        $$('[data-filtro]', grupo).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        $$('[data-categoria]', zona).forEach(function (el) { el.classList.toggle('oculto', f !== '*' && el.getAttribute('data-categoria') !== f); });
      });
    });
  });

  parte('galería', function () {
    var fotos = $$('[data-galeria] img'); if (!fotos.length || !window.HTMLDialogElement) return;
    var d = nuevo('dialog', 'lightbox'), img = nuevo('img'), i = 0;
    d.setAttribute('aria-label', 'Foto ampliada'); img.alt = '';
    function boton(clase, etiqueta, icono) { var b = nuevo('button', clase); b.type = 'button'; b.setAttribute('aria-label', etiqueta); b.innerHTML = icono; return b; }
    d.append(img, boton('lightbox__ant', 'Foto anterior', ICONOS.flecha), boton('lightbox__sig', 'Foto siguiente', ICONOS.flecha), boton('lightbox__cerrar', 'Cerrar', ICONOS.cerrar));
    body.appendChild(d);
    function ver(n) { i = (n + fotos.length) % fotos.length; img.src = fotos[i].currentSrc || fotos[i].src; img.alt = fotos[i].alt; }
    fotos.forEach(function (f, k) { (f.closest('button') || f).addEventListener('click', function () { ver(k); d.showModal(); }); });
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('.lightbox__cerrar')) d.close();
      else if (e.target.closest('.lightbox__ant')) ver(i - 1);
      else if (e.target.closest('.lightbox__sig')) ver(i + 1);
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') ver(i - 1); if (e.key === 'ArrowRight') ver(i + 1); });
  });

  parte('horario', function () {
    $$('[data-horarios]').forEach(function (el) {
      var h = JSON.parse(el.getAttribute('data-horarios')), hoy = new Date(), d = hoy.getDay(), m = hoy.getHours() * 60 + hoy.getMinutes();
      var ayer = (d + 6) % 7;
      var abierto = h.some(function (t) {
        if (t.c > t.a) return t.d.indexOf(d) >= 0 && m >= t.a && m < t.c;
        return (t.d.indexOf(d) >= 0 && m >= t.a) || (t.d.indexOf(ayer) >= 0 && m < t.c);
      });
      el.textContent = abierto ? 'Abierto ahora' : 'Cerrado ahora';
      el.classList.toggle('abierto--cerrado', !abierto);
      el.hidden = false;
    });
  });

  parte('año', function () { $$('[data-anio]').forEach(function (e) { e.textContent = String(new Date().getFullYear()); }); });

  parte('fotos', function () {
    function respaldo(img) {
      if (img.getAttribute('data-rota')) return;
      img.setAttribute('data-rota', '1');
      var color = getComputedStyle(raiz).getPropertyValue('--primario').trim() || '#888888';
      img.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="' + color + '" opacity=".2"/></svg>');
    }
    $$('img').forEach(function (img) {
      img.addEventListener('error', function () { respaldo(img); });
      if (img.complete && img.getAttribute('src') && !img.naturalWidth) respaldo(img);
    });
  });

  parte('enlaces externos', function () { $$('a[href^="http"]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; }); });
})();
`;
