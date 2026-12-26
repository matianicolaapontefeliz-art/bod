/* Fotos de licencia libre (Unsplash y StockSnap CC0), miradas una por una. Las CC0 se sirven desde aquí mismo (sitio/fotos/): StockSnap no deja enlazarlas. «alt» dice lo que de verdad se ve: nunca que es el local del cliente */
const u = id => 'https://images.unsplash.com/photo-' + id + '?w=1400&q=75&auto=format&fit=crop', k = id => 'https://asistente-bod.whatsapp-servidor.workers.dev/app/fotos/' + id + '.jpg';
export const FOTOTECA = {
  barbero: [u('1503951914875-452162b0f3f1'), 'Barbero arreglando la barba de un cliente con tijeras'], tijeras: [k('tijeras'), 'Tijeras de peluquería vistas de cerca'],
  salonComer: [u('1517248135467-4c7edcad34c4'), 'Comedor de un restaurante con mesas servidas'], pescado: [k('pescado'), 'Pescado a la plancha con ensalada y limón'], cocineros: [k('cocineros'), 'Cocineros terminando varios platos'], mesa: [k('mesa'), 'Mesa de madera lista para comer'], platos: [u('1504674900247-0877df9cc836'), 'Platos servidos sobre una mesa'],
  herramientas: [k('herramientas'), 'Pared de taller con sierras, martillos y formones'], pintor: [k('pintor'), 'Pintor con rodillo frente a una pared amarilla'], obra: [u('1504307651254-35680f356dfd'), 'Trabajadores con casco en una construcción'],
  vegetales: [k('vegetales'), 'Cajas de vegetales y viandas en un mercado'], pizza: [u('1513104890138-7c749659a591'), 'Pizza recién horneada'], cafe: [u('1495474472287-4d71bcdd2085'), 'Tres tazas de café vistas desde arriba'], pan: [u('1509440159596-0249088772ff'), 'Panes rústicos con espigas'], bizcocho: [u('1578985545062-69928b1d9587'), 'Bizcocho de chocolate'],
  maquillaje: [u('1522335789203-aabd1fc54bc9'), 'Maquillaje sobre una mesa blanca'], spa: [u('1540555700478-4be289fbecef'), 'Toalla, crema y tulipanes'], ropa: [u('1441986300917-64674bd600d8'), 'Tienda de ropa con percheros'], flores: [u('1490750967868-88aa4486c946'), 'Flores amarillas al sol'],
  pesas: [u('1534438327276-14e5300c3a48'), 'Fila de mancuernas en un gimnasio'], ejercicio: [u('1571019613454-1cb2f99b2d8b'), 'Mujer haciendo abdominales'], carro: [u('1494976388531-d1058494cdd8'), 'Carro deportivo de frente'], mecanica: [k('mecanica'), 'Taller de mecánica en blanco y negro'],
  dentista: [u('1606811841689-23dfddce3e95'), 'Dentista atendiendo a un paciente'], doctora: [u('1559839734-2b71ea197ec2'), 'Doctora con bata blanca'], medico: [u('1576091160399-112ba8d25d1d'), 'Médico con estetoscopio usando el celular'],
  hotel: [u('1566073771259-6a8506099945'), 'Hotel con piscina al atardecer'], casa: [u('1564013799919-ab600027ffc6'), 'Casa blanca con piscina'], viaje: [u('1488646953014-85cb44e25828'), 'Mapa, cámara y mochila de viaje'], perro: [u('1587300003388-59208cc962cb'), 'Perro feliz junto al mar'], escuela: [u('1503676260728-1c00da094a0b'), 'Libros, manzana y lápices sobre un escritorio'],
  computadora: [u('1498050108023-c5249f4df085'), 'Computadora portátil con código'], equipo: [u('1522071820081-009f0129c71c'), 'Personas trabajando juntas con computadoras'], camara: [u('1516035069371-29a1b244cc32'), 'Cámara y lentes fotográficos'],
};
/* Giro del negocio → sus fotos (la primera es la portada), su estilo y el tipo de portada. El orden importa: gana el primero que coincide */
export const GIROS = [
  [/barber/, ['barbero', 'tijeras'], 'fuerte', 'foto'], [/ferreter|material(es)? de construccion|pinturas?\b/, ['herramientas', 'pintor', 'obra'], 'obra', 'dividida'], [/pizz/, ['pizza', 'salonComer', 'mesa'], 'calido', 'centrada'],
  [/cafe|cafeter/, ['cafe', 'pan', 'bizcocho'], 'calido', 'dividida'], [/panader|reposter|pasteler|bizcoch/, ['pan', 'bizcocho', 'cafe'], 'calido', 'dividida'], [/restaurant|comedor|comida|cocina|parrilla|marisc|empanada|fritura/, ['salonComer', 'pescado', 'cocineros', 'mesa', 'platos'], 'calido', 'centrada'],
  [/colmad|supermercado|fruter|vegetal/, ['vegetales'], 'calido', 'dividida'], [/constructor|construccion|albanil/, ['obra', 'herramientas'], 'obra', 'foto'], [/mecanic|taller|carro|auto(s|motr|lavado)|gomera|repuesto/, ['mecanica', 'carro'], 'fuerte', 'foto'],
  [/gimnasio|gym|crossfit|entrenad/, ['pesas', 'ejercicio'], 'fuerte', 'foto'], [/salon|belleza|una(s|)\b.*(gel|acril)|maquilla|peluquer/, ['maquillaje', 'tijeras', 'spa'], 'elegante', 'dividida'], [/\bspa\b|masaje/, ['spa', 'maquillaje'], 'elegante', 'dividida'], [/ropa|boutique|moda/, ['ropa'], 'elegante', 'foto'], [/florister|flores/, ['flores'], 'elegante', 'dividida'],
  [/dent(al|ista)|odonto/, ['dentista', 'doctora'], 'limpio', 'dividida'], [/clinic|medic|doctor|salud/, ['doctora', 'medico'], 'limpio', 'dividida'], [/hotel|villa/, ['hotel', 'casa'], 'viajero', 'foto'], [/tour|viaje|excursion|turismo/, ['viaje', 'hotel'], 'viajero', 'foto'], [/inmobiliar|bienes raices/, ['casa'], 'viajero', 'foto'],
  [/veterinar|mascota/, ['perro'], 'alegre', 'dividida'], [/escuela|colegio|clases/, ['escuela'], 'limpio', 'dividida'], [/software|tecnolog|programa|agencia/, ['computadora', 'equipo'], 'moderno', 'centrada'], [/fotograf/, ['camara'], 'elegante', 'foto'],
];
const plano = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const giroDe = (...textos) => { for (const t of textos) { const p = plano(t), g = p && GIROS.find(([re]) => re.test(p)); if (g) return { fotos: g[1], estilo: g[2], portada: g[3] }; } return null; };
/* Portada, «nosotros» y galería llevan foto del giro. Los productos no: una foto ajena haría creer que es el producto del cliente */
export function ponerFotos(sitio, giro, antes = null) {
  const s = structuredClone(sitio), cola = giro ? giro.fotos.slice() : [], urls = {}, fotos = [];
  /* Al editar, cada lugar conserva la foto que ya tenía (puede ser una que subió la persona) */
  const ya = (antes && antes.fotosUrl) || {}; if (ya.logo) urls.logo = ya.logo;
  const dar = (id, formato) => { if (antes && ya[id]) { const f = (antes.fotos || []).find(x => x.id === id) || {}, i = cola.findIndex(c => FOTOTECA[c][0] === ya[id]); if (i >= 0) cola.splice(i, 1); urls[id] = ya[id]; fotos.push({ id, que: f.que || 'propia', alt: f.alt || s.negocio, formato }); return id; } const c = cola.shift(); if (!c) return ''; const [url, alt] = FOTOTECA[c]; urls[id] = url; fotos.push({ id, que: c, alt, formato }); return id; };
  const portada = s.secciones[0], galeria = s.secciones.find(x => x.tipo === 'galeria');
  portada.foto = dar('portada', portada.variante === 'dividida' ? 'cuadrada' : 'horizontal'); if (!portada.foto) portada.variante = 'centrada';
  for (const x of s.secciones) { if (x.tipo === 'nosotros') x.foto = dar('nosotros', 'cuadrada'); for (const i of x.items || []) if ('foto' in i) i.foto = ''; }
  if (galeria) { galeria.fotos = []; while ((cola.length || ya['galeria-' + (galeria.fotos.length + 1)]) && galeria.fotos.length < 4) galeria.fotos.push(dar('galeria-' + (galeria.fotos.length + 1), 'cuadrada')); }
  s.secciones = s.secciones.filter(x => x.tipo !== 'galeria' || (x === galeria && x.fotos.length >= 2)); const quedan = new Set(s.secciones.flatMap(x => [x.foto, ...(x.fotos || [])])); s.fotos = fotos.filter(f => quedan.has(f.id)); s.fotosUrl = Object.fromEntries(s.fotos.map(f => [f.id, urls[f.id]])); if (urls.logo) s.fotosUrl.logo = urls.logo;
  s.menu = (s.menu || []).filter(m => s.secciones.some(x => x.id === m.id)); return s;
}
