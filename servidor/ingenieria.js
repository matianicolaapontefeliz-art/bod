/* Inteligencia multilenguaje de XIOM.IA: identificar lenguajes, entender proyectos y elegir tecnologías.
   Módulo puro (sin red ni base de datos) para poder probarlo solo. */

const sinAc = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* Catálogo: ext = extensiones, firmas = pistas dentro del código, donde = dónde puede ejecutarlo XIOM.IA hoy,
   para = para qué es mejor, prueba = programa real que imprime «XIOM-OK 42» (así se comprueba de verdad) */
export const LENGUAJES = {
  html: { nombre: 'HTML', ext: ['html', 'htm'], firmas: [/<!doctype html/i, /<html[\s>]/i, /<div[\s>]/i], donde: 'ninguno', para: 'estructura de páginas web' },
  css: { nombre: 'CSS', ext: ['css', 'scss', 'sass'], firmas: [/[.#][\w-]+\s*\{[^}]*:[^}]*\}/, /@media\s/, /:root\s*\{/], donde: 'ninguno', para: 'diseño y adaptación a pantallas' },
  javascript: { nombre: 'JavaScript', ext: ['js', 'mjs', 'cjs', 'jsx'], firmas: [/\bconsole\.log\(/, /\bdocument\.\w+/, /\b(const|let)\s+\w+\s*=/, /=>\s*[{(]/, /\brequire\(['"]/], donde: 'laptop+remoto', para: 'interactividad web, servidores Node, automatización', prueba: 'console.log("XIOM-OK", [20, 22].reduce((a, b) => a + b));' },
  typescript: { nombre: 'TypeScript', ext: ['ts', 'tsx'], firmas: [/:\s*(string|number|boolean|void)\b/, /\binterface\s+\w+\s*\{/, /\bas\s+(string|number|any)\b/, /<\w+>\(/], donde: 'remoto', para: 'JavaScript grande con tipos', prueba: 'const n: number[] = [20, 22]; console.log("XIOM-OK", n.reduce((a, b) => a + b, 0));' },
  python: { nombre: 'Python', ext: ['py', 'pyw'], firmas: [/^\s*def\s+\w+\(.*\):\s*$/m, /^\s*import\s+\w+/m, /^\s*from\s+\w+(\.\w+)*\s+import\b/m, /\bprint\(/, /if __name__\s*==/], donde: 'laptop+remoto', para: 'datos, IA, scripts, servidores rápidos de hacer', prueba: 'print("XIOM-OK", sum([20, 22]))' },
  java: { nombre: 'Java', ext: ['java'], firmas: [/\bpublic\s+(static\s+)?(class|void)\b/, /System\.out\.print/, /^\s*import\s+java\./m, /\bString\[\]\s+args\b/], donde: 'remoto', para: 'lógica de negocio con clases, Android clásico', prueba: 'class Main { public static void main(String[] a) { int s = 0; for (int x : new int[]{20, 22}) s += x; System.out.println("XIOM-OK " + s); } }' },
  c: { nombre: 'C', ext: ['c', 'h'], firmas: [/#include\s*<std(io|lib)\.h>/, /\bint\s+main\s*\(/, /\bprintf\(/, /\bmalloc\(/], donde: 'laptop+remoto', para: 'velocidad máxima y control de la memoria', prueba: '#include <stdio.h>\nint main(void) { int s = 20 + 22; printf("XIOM-OK %d\\n", s); return 0; }' },
  cpp: { nombre: 'C++', ext: ['cpp', 'cc', 'cxx', 'hpp'], firmas: [/#include\s*<(iostream|vector|string|map)>/, /\bstd::/, /\bcout\s*<</, /\bnamespace\s+\w+/], donde: 'laptop+remoto', para: 'juegos, motores y programas muy rápidos', prueba: '#include <iostream>\nint main() { int s = 20 + 22; std::cout << "XIOM-OK " << s << "\\n"; }' },
  csharp: { nombre: 'C#', ext: ['cs'], firmas: [/^\s*using\s+System/m, /\bConsole\.Write(Line)?\(/, /\bnamespace\s+[\w.]+\s*\{?/, /\bpublic\s+class\b/], donde: 'laptop+remoto', para: 'apps de Windows, juegos Unity, servicios', prueba: 'class P { static void Main() { int s = 20 + 22; System.Console.WriteLine("XIOM-OK " + s); } }' },
  php: { nombre: 'PHP', ext: ['php'], firmas: [/<\?php/, /\$\w+\s*=/, /\becho\s+/], donde: 'remoto', para: 'sitios con servidor (WordPress, Laravel)', prueba: '<?php echo "XIOM-OK " . (20 + 22) . "\\n";' },
  go: { nombre: 'Go', ext: ['go'], firmas: [/^package\s+\w+/m, /\bfunc\s+main\(\)/, /\bfmt\.Print/, /:=/], donde: 'remoto', para: 'servidores y herramientas concurrentes', prueba: 'package main\nimport "fmt"\nfunc main() { fmt.Println("XIOM-OK", 20+22) }' },
  rust: { nombre: 'Rust', ext: ['rs'], firmas: [/\bfn\s+main\(\)/, /\blet\s+mut\b/, /\bprintln!\(/, /\buse\s+std::/], donde: 'laptop+remoto', para: 'programas rápidos y seguros', prueba: 'fn main() { let s: i32 = [20, 22].iter().sum(); println!("XIOM-OK {}", s); }' },
  ruby: { nombre: 'Ruby', ext: ['rb'], firmas: [/^\s*def\s+\w+.*\n/m, /\bputs\s+/, /\bend\s*$/m, /\brequire\s+['"]/], donde: 'remoto', para: 'scripts y Rails', prueba: 'puts "XIOM-OK #{[20, 22].sum}"' },
  swift: { nombre: 'Swift', ext: ['swift'], firmas: [/^import\s+(Foundation|SwiftUI|UIKit)/m, /\bfunc\s+\w+\(.*\)\s*(->\s*\w+)?\s*\{/, /\bvar\s+\w+\s*:\s*\w+/], donde: 'remoto', para: 'apps de iPhone y Mac', prueba: 'print("XIOM-OK \\(20 + 22)")' },
  kotlin: { nombre: 'Kotlin', ext: ['kt', 'kts'], firmas: [/\bfun\s+main\(/, /\bval\s+\w+\s*[:=]/, /\bprintln\(/], donde: 'ninguno', para: 'apps de Android' },
  dart: { nombre: 'Dart', ext: ['dart'], firmas: [/\bvoid\s+main\(\)/, /import\s+'package:/, /\bWidget\s+build\(/], donde: 'ninguno', para: 'apps móviles con Flutter' },
  sql: { nombre: 'SQL', ext: ['sql'], firmas: [/\bSELECT\b[\s\S]*\bFROM\b/i, /\bCREATE\s+TABLE\b/i, /\bINSERT\s+INTO\b/i], donde: 'laptop+remoto', para: 'guardar y consultar datos', prueba: "SELECT 'XIOM-OK ' || (20 + 22);" },
  bash: { nombre: 'Bash', ext: ['sh', 'bash'], firmas: [/^#!.*\b(ba)?sh\b/m, /\becho\s+["$]/, /\bfi\s*$/m], donde: 'remoto', para: 'automatizar tareas en Linux', prueba: 'echo "XIOM-OK $((20 + 22))"' },
  powershell: { nombre: 'PowerShell', ext: ['ps1', 'psm1'], firmas: [/\bWrite-(Host|Output)\b/, /\$\w+\s*=\s*Get-/, /\bparam\s*\(/i], donde: 'laptop', para: 'automatizar Windows', prueba: 'Write-Output ("XIOM-OK " + (20 + 22))' },
  r: { nombre: 'R', ext: ['r', 'rmd'], firmas: [/<-\s/, /\blibrary\(/, /\bdata\.frame\(/], donde: 'remoto', para: 'estadística y gráficas', prueba: 'cat("XIOM-OK", 20 + 22, "\\n")' },
  matlab: { nombre: 'MATLAB', ext: ['m', 'mlx'], firmas: [/^\s*function\s+.*=\s*\w+\(/m, /\bdisp\(/, /\bzeros\(|\bones\(/], donde: 'ninguno', para: 'cálculo numérico (en Python con numpy se hace igual)' },
  scala: { nombre: 'Scala', ext: ['scala'], firmas: [/\bobject\s+\w+\s*(extends\s+App)?\s*\{/, /\bdef\s+main\(/, /\bval\s+\w+\s*=/], donde: 'remoto', para: 'datos grandes (Spark) y programación funcional', prueba: 'object Main { def main(a: Array[String]): Unit = println("XIOM-OK " + (20 + 22)) }' },
  lua: { nombre: 'Lua', ext: ['lua'], firmas: [/\blocal\s+\w+\s*=/, /\bfunction\s+\w+\(.*\)\s*$/m, /\bend\s*$/m], donde: 'remoto', para: 'scripts dentro de juegos', prueba: 'print("XIOM-OK", 20 + 22)' },
  elixir: { nombre: 'Elixir', ext: ['ex', 'exs'], firmas: [/\bdefmodule\s+\w+/, /\bdef\s+\w+.*\sdo\b/, /\|>/], donde: 'remoto', para: 'sistemas en tiempo real muy estables', prueba: 'IO.puts("XIOM-OK #{20 + 22}")' },
  solidity: { nombre: 'Solidity', ext: ['sol'], firmas: [/\bpragma\s+solidity\b/, /\bcontract\s+\w+\s*\{/], donde: 'ninguno', para: 'contratos inteligentes (blockchain)' },
  perl: { nombre: 'Perl', ext: ['pl', 'pm'], firmas: [/^#!.*perl/m, /\bmy\s+[$@%]\w+/, /\buse\s+strict\b/], donde: 'laptop+remoto', para: 'texto y scripts viejos', prueba: 'print "XIOM-OK ", 20 + 22, "\\n";' },
  haskell: { nombre: 'Haskell', ext: ['hs'], firmas: [/^module\s+\w+/m, /::\s*\w+\s*(->|$)/m, /\bmain\s*=\s*do\b/], donde: 'remoto', para: 'programación funcional pura', prueba: 'main = putStrLn ("XIOM-OK " ++ show (20 + 22))' },
  julia: { nombre: 'Julia', ext: ['jl'], firmas: [/\bfunction\s+\w+\(.*\)\s*$/m, /\busing\s+\w+/, /\bprintln\(/], donde: 'remoto', para: 'ciencia y cálculo numérico', prueba: 'println("XIOM-OK ", 20 + 22)' },
};
/* Archivos que no son un lenguaje pero dicen qué usa el proyecto */
const OTROS_EXT = { json: 'JSON', yml: 'YAML', yaml: 'YAML', toml: 'TOML', md: 'Markdown', xml: 'XML', txt: 'Texto', csv: 'CSV', svg: 'SVG', png: '', jpg: '', jpeg: '', gif: '', webp: '', ico: '', lock: '', env: '', gitignore: '', pdf: '', zip: '' };
const POR_EXT = {}; for (const [id, l] of Object.entries(LENGUAJES)) for (const e of l.ext) POR_EXT[e] = id;

const FRAMEWORKS = [
  ['React', /from\s+['"]react['"]|require\(['"]react['"]\)|\bReact\.|useState\(/], ['Vue', /from\s+['"]vue['"]|createApp\(|\bv-(if|for|model)\b/],
  ['Angular', /@angular\/|@Component\(/], ['Svelte', /\.svelte\b|from\s+['"]svelte/], ['Next.js', /from\s+['"]next[\/'"]|getServerSideProps/],
  ['Express', /require\(['"]express['"]\)|from\s+['"]express['"]/], ['NestJS', /@nestjs\//], ['Hono', /from\s+['"]hono['"]/],
  ['Cloudflare Workers', /export\s+default\s*\{[\s\S]*async\s+fetch\(|wrangler/], ['jQuery', /\$\(['"][^'"]+['"]\)|jquery/i],
  ['Tailwind CSS', /tailwind|class="[^"]*\b(flex|grid|px-\d|py-\d|text-\w+-\d00)\b/], ['Bootstrap', /bootstrap(\.min)?\.(css|js)|class="[^"]*\b(container|btn btn-|col-md-)/],
  ['Flask', /from\s+flask\s+import|Flask\(__name__\)/], ['Django', /from\s+django|INSTALLED_APPS/], ['FastAPI', /from\s+fastapi|FastAPI\(\)/],
  ['pandas', /import\s+pandas|pd\.read_/], ['NumPy', /import\s+numpy|np\.array\(/], ['PyTorch', /import\s+torch\b/], ['TensorFlow', /import\s+tensorflow|from\s+tensorflow/],
  ['Spring', /@SpringBootApplication|org\.springframework/], ['Laravel', /Illuminate\\|artisan/], ['Rails', /Rails\.application|ActiveRecord/],
  ['Flutter', /package:flutter\/|StatelessWidget|StatefulWidget/], ['SwiftUI', /import\s+SwiftUI/], ['Jetpack Compose', /androidx\.compose|@Composable/],
  ['Unity', /using\s+UnityEngine|MonoBehaviour/], ['Tokio', /tokio::|#\[tokio::main\]/], ['Actix', /actix_web/], ['SQLite', /sqlite3|\.prepare\(|CREATE TABLE/i],
];

/* Manifiestos: dicen versiones y dependencias */
const MANIFIESTOS = {
  'package.json': t => { try { const j = JSON.parse(t); return { lenguaje: 'javascript', dependencias: { ...j.dependencies, ...j.devDependencies }, version: (j.engines || {}).node ? 'Node ' + j.engines.node : '' }; } catch { return { lenguaje: 'javascript', dependencias: {}, version: '', roto: true }; } },
  'requirements.txt': t => ({ lenguaje: 'python', dependencias: Object.fromEntries(t.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => { const m = l.match(/^([A-Za-z0-9_.\-]+)\s*([=<>~!]+\s*[\w.*]+)?/); return m ? [m[1], (m[2] || '*').replace(/\s/g, '')] : null; }).filter(Boolean)), version: '' }),
  'cargo.toml': t => ({ lenguaje: 'rust', dependencias: Object.fromEntries([...(t.split(/\[dependencies\]/i)[1] || '').split(/\n\[/)[0].matchAll(/^\s*([\w\-]+)\s*=\s*(?:"([^"]+)"|\{[^}]*version\s*=\s*"([^"]+)")/gm)].map(m => [m[1], m[2] || m[3]])), version: ((t.match(/edition\s*=\s*"(\d+)"/) || [])[1] || '') && 'edición ' + t.match(/edition\s*=\s*"(\d+)"/)[1] }),
  'go.mod': t => ({ lenguaje: 'go', dependencias: Object.fromEntries([...t.matchAll(/^\s*(?:require\s+)?([\w.\-/]+\.\w+\/[\w.\-/]+)\s+(v[\w.\-+]+)/gm)].map(m => [m[1], m[2]])), version: (t.match(/^go\s+([\d.]+)/m) || [])[1] ? 'Go ' + t.match(/^go\s+([\d.]+)/m)[1] : '' }),
  'composer.json': t => { try { const j = JSON.parse(t); return { lenguaje: 'php', dependencias: j.require || {}, version: '' }; } catch { return { lenguaje: 'php', dependencias: {}, version: '', roto: true }; } },
  'gemfile': t => ({ lenguaje: 'ruby', dependencias: Object.fromEntries([...t.matchAll(/^\s*gem\s+['"]([\w\-]+)['"](?:\s*,\s*['"]([^'"]+)['"])?/gm)].map(m => [m[1], m[2] || '*'])), version: '' }),
  'pubspec.yaml': t => ({ lenguaje: 'dart', dependencias: Object.fromEntries([...(t.split(/^dependencies:/m)[1] || '').split(/^\S/m)[0].matchAll(/^\s+([\w_]+):\s*([^\n]*)/gm)].map(m => [m[1], m[2].trim() || '*'])), version: '' }),
  'pom.xml': t => ({ lenguaje: 'java', dependencias: Object.fromEntries([...t.matchAll(/<artifactId>([^<]+)<\/artifactId>\s*(?:<version>([^<]+)<\/version>)?/g)].map(m => [m[1], m[2] || '*'])), version: (t.match(/<(?:java\.version|maven\.compiler\.source)>([^<]+)</) || [])[1] ? 'Java ' + t.match(/<(?:java\.version|maven\.compiler\.source)>([^<]+)</)[1] : '' }),
};

/* Dependencias que aparecen en el propio código (import, require, use, #include…) */
function dependenciasDelCodigo(id, t) {
  const f = (re, g = 1) => [...new Set([...t.matchAll(re)].map(m => m[g]))];
  const propio = d => d.startsWith('.') || d.startsWith('/');
  switch (id) {
    case 'javascript': case 'typescript': return f(/(?:from|require\(|import\()\s*['"]([^'"]+)['"]/g).filter(d => !propio(d)).map(d => d.startsWith('@') ? d.split('/').slice(0, 2).join('/') : d.split('/')[0]);
    case 'python': return f(/^\s*(?:import|from)\s+([\w]+)/gm);
    case 'java': return f(/^\s*import\s+([\w.]+)\s*;/gm).map(d => d.split('.').slice(0, 2).join('.'));
    case 'c': case 'cpp': return f(/#include\s*[<"]([^>"]+)[>"]/g);
    case 'csharp': return f(/^\s*using\s+([\w.]+)\s*;/gm);
    case 'rust': return f(/^\s*use\s+(\w+)::/gm).filter(d => !['std', 'crate', 'self', 'super'].includes(d));
    case 'go': return f(/^\s*"([\w.\-/]+)"\s*$/gm);
    case 'php': return f(/^\s*use\s+([\w\\]+)/gm);
    case 'ruby': return f(/^\s*require\s+['"]([^'"]+)['"]/gm);
    default: return [];
  }
}

/* Frameworks que se reconocen por el nombre del paquete en las dependencias */
const PAQUETES = { express: 'Express', react: 'React', vue: 'Vue', next: 'Next.js', svelte: 'Svelte', hono: 'Hono', '@nestjs/core': 'NestJS', '@angular/core': 'Angular', tailwindcss: 'Tailwind CSS', bootstrap: 'Bootstrap', jquery: 'jQuery', flask: 'Flask', django: 'Django', fastapi: 'FastAPI', pandas: 'pandas', numpy: 'NumPy', torch: 'PyTorch', tensorflow: 'TensorFlow', tokio: 'Tokio', 'actix-web': 'Actix', 'laravel/framework': 'Laravel', rails: 'Rails', flutter: 'Flutter' };
const nombreDeArchivo = n => String(n || '').replace(/\\/g, '/').split('/').pop();
const extDe = n => { const f = nombreDeArchivo(n).toLowerCase(); return f.includes('.') ? f.split('.').pop() : ''; };

/* ¿Qué lenguaje es? Primero la extensión; si no sirve, el #! y, al final, las firmas del propio código. */
export function identificarLenguaje(nombre = '', codigo = '') {
  const t = String(codigo || ''), ext = extDe(nombre), base = nombreDeArchivo(nombre).toLowerCase();
  if (MANIFIESTOS[base]) return { id: MANIFIESTOS[base]('').lenguaje, lenguaje: LENGUAJES[MANIFIESTOS[base]('').lenguaje]?.nombre || '', confianza: 0.95, por: 'archivo de dependencias ' + base, manifiesto: true };
  if (/^#!.*\bpython/m.test(t.slice(0, 120))) return { id: 'python', lenguaje: 'Python', confianza: 0.98, por: 'línea #!' };
  const sb = (t.match(/^#!\s*(?:\S*\/)?(?:env\s+)?(\w+)/) || [])[1];
  if (sb) { const m = { node: 'javascript', bash: 'bash', sh: 'bash', perl: 'perl', ruby: 'ruby', php: 'php', lua: 'lua' }[sb]; if (m) return { id: m, lenguaje: LENGUAJES[m].nombre, confianza: 0.98, por: 'línea #!' }; }
  let porExt = POR_EXT[ext];
  if (ext === 'h' || ext === 'm') porExt = null; /* ambiguas: se miran las firmas */
  const puntos = {};
  for (const [id, l] of Object.entries(LENGUAJES)) { const n = l.firmas.filter(re => re.test(t)).length; if (n) puntos[id] = n / l.firmas.length; }
  if (porExt) return { id: porExt, lenguaje: LENGUAJES[porExt].nombre, confianza: puntos[porExt] ? Math.min(0.99, 0.85 + puntos[porExt] * 0.14) : 0.85, por: 'extensión .' + ext };
  const orden = Object.entries(puntos).sort((a, b) => b[1] - a[1]);
  if (orden.length && orden[0][1] >= 0.25 && (!orden[1] || orden[0][1] > orden[1][1])) return { id: orden[0][0], lenguaje: LENGUAJES[orden[0][0]].nombre, confianza: Math.min(0.9, 0.4 + orden[0][1] * 0.5), por: 'su sintaxis' };
  if (OTROS_EXT[ext] !== undefined) return { id: '', lenguaje: OTROS_EXT[ext] || '', confianza: 0.9, por: 'extensión .' + ext, noEsLenguaje: true };
  return { id: '', lenguaje: '', confianza: 0, por: ext ? 'extensión desconocida .' + ext : 'sin pistas', desconocido: true, extension: ext };
}

/* Un archivo suelto: lenguaje, frameworks, dependencias. */
export function analizarArchivo(nombre, codigo) {
  const t = String(codigo || ''), id = identificarLenguaje(nombre, t), base = nombreDeArchivo(nombre).toLowerCase();
  const r = { archivo: nombreDeArchivo(nombre), ...id, frameworks: [], dependencias: [], versiones: [], lineas: t ? t.split('\n').length : 0 };
  if (MANIFIESTOS[base]) { const m = MANIFIESTOS[base](t); r.dependencias = Object.entries(m.dependencias || {}).map(([n, v]) => n + (v && v !== '*' ? '@' + v : '')); if (m.version) r.versiones.push(m.version); if (m.roto) r.aviso = 'el archivo está mal escrito'; }
  else if (id.id) r.dependencias = dependenciasDelCodigo(id.id, t);
  r.frameworks = [...new Set([...FRAMEWORKS.filter(([, re]) => re.test(t) || re.test(r.dependencias.join(' '))).map(([n]) => n), ...r.dependencias.map(d => PAQUETES[d.replace(/@[^@/]*$/, '').toLowerCase()]).filter(Boolean)])];
  const v = t.match(/\b(?:python|node|java|rustc|go)\s*(?:version)?\s*[=>~^]*\s*(\d+(?:\.\d+){0,2})/i); if (v && !r.versiones.length && MANIFIESTOS[base]) r.versiones.push(v[0]);
  return r;
}

/* Un proyecto entero: varios lenguajes a la vez, qué conecta a cuáles y qué no conoce. */
export function analizarProyecto(archivos) {
  const por = {}, frameworks = new Set(), deps = {}, versiones = [], desconocidos = {}, avisos = [];
  for (const a of archivos || []) {
    const r = analizarArchivo(a.nombre, a.texto); if (r.desconocido) { desconocidos[r.extension || r.archivo] = (desconocidos[r.extension || r.archivo] || 0) + 1; continue; }
    if (r.id) { por[r.id] = por[r.id] || { lenguaje: r.lenguaje, archivos: [], lineas: 0 }; por[r.id].archivos.push(r.archivo); por[r.id].lineas += r.lineas; (deps[r.id] = deps[r.id] || new Set()); r.dependencias.forEach(d => deps[r.id].add(d)); }
    r.frameworks.forEach(f => frameworks.add(f)); r.versiones.forEach(v => versiones.push(v)); if (r.aviso) avisos.push(r.archivo + ': ' + r.aviso);
  }
  const ids = Object.keys(por), conexiones = [];
  const hay = i => ids.includes(i);
  if (hay('html') && hay('css')) conexiones.push('HTML + CSS: el diseño de la página');
  if (hay('html') && hay('javascript')) conexiones.push('HTML + JavaScript: la página reacciona al usuario');
  if (hay('python') && hay('sql')) conexiones.push('Python + SQL: Python guarda y consulta los datos');
  if (hay('javascript') && (hay('python') || hay('php') || hay('go') || hay('ruby') || hay('java') || hay('rust'))) conexiones.push('JavaScript en la página + ' + ['python', 'php', 'go', 'ruby', 'java', 'rust'].filter(hay).map(i => LENGUAJES[i].nombre).join('/') + ' en el servidor (se hablan por JSON o API)');
  if ((hay('c') || hay('cpp') || hay('rust')) && hay('python')) conexiones.push('Python + código rápido (C/C++/Rust): lo pesado va en el rápido');
  return { lenguajes: ids.map(i => ({ id: i, ...por[i], dependencias: [...deps[i]].slice(0, 30) })).sort((a, b) => b.lineas - a.lineas), multilenguaje: ids.length > 1, frameworks: [...frameworks], versiones: [...new Set(versiones)], conexiones, desconocidos: Object.keys(desconocidos).map(e => ({ extension: e, archivos: desconocidos[e], aprender: 'Tecnología que aún no conozco (.' + e + '): estudiar su documentación oficial con /estudiar' })), avisos };
}

/* Elegir tecnologías: solo agrega una capa si el pedido la necesita (nada de lenguajes de adorno). */
export function recomendarTecnologias(descripcion) {
  const q = sinAc(descripcion), tiene = re => re.test(q);
  const esWeb = tiene(/\b(pagina|web|sitio|landing|tienda|portafolio|blog|frontend)\b/), esApp = tiene(/\b(aplicacion|app|plataforma|sistema|panel|dashboard|admin)\b/);
  const login = tiene(/\b(login|usuario|usuarios|cuenta|cuentas|registr|autentic|contrasena|sesion)\b/), pagos = tiene(/\b(pago|pagos|cobr|stripe|paypal|tarjeta|checkout|suscripcion)\b/);
  const datos = tiene(/\b(base de datos|guardar|inventario|ventas|clientes|pedidos|reservas|historial|registro|catalogo)\b/) || login || pagos;
  const ia = tiene(/\b(ia|inteligencia artificial|machine learning|modelo|chatbot|red neuronal|aprendizaje automatico|clasific)/);
  const rapido = tiene(/\b(rapido|rendimiento|pesado|millones|simulacion|procesar muchos|velocidad|motor|tiempo real)\b/);
  const movil = tiene(/\b(android|iphone|ios|app movil|celular|flutter)\b/), juego = tiene(/\b(juego|videojuego|game)\b/);
  const auto = tiene(/\b(automatiz|script|tarea programada|renombrar|ordenar archivos|backup|copia de seguridad)\b/);
  const cadena = tiene(/\b(blockchain|contrato inteligente|solidity|token|nft)\b/), mates = tiene(/\b(estadistica|grafica|analisis de datos|matlab|regresion)\b/);
  const capas = [], evitar = [], autorizacion = [];
  const compleja = esApp && (tiene(/\b(dashboard|panel|muchas pantallas|varias vistas|tiempo real|estado)\b/) || login);
  if (esWeb || esApp) {
    capas.push({ capa: 'frontend', lenguajes: ['HTML', 'CSS', 'JavaScript'], porque: 'Es lo que entiende el navegador: HTML la estructura, CSS el diseño, JavaScript lo que reacciona.' });
    if (compleja) capas.push({ capa: 'framework', lenguajes: ['un framework ligero (Vue o React)'], porque: 'Solo porque hay muchas vistas y estado que cambia; en una página simple no se necesita.' });
    else evitar.push('Frameworks de frontend (React, Angular…): una página simple va mejor en HTML, CSS y JavaScript puros: carga más rápido y hay menos que mantener.');
  }
  if (datos || login || pagos || tiene(/\bapi\b/)) {
    capas.push({ capa: 'servidor', lenguajes: ia ? ['Python'] : ['JavaScript (Cloudflare Workers o Node)'], porque: ia ? 'Python tiene las librerías de IA y de datos.' : 'Comparte lenguaje con el frontend y XIOM.IA ya lo publica gratis en Cloudflare.' });
    capas.push({ capa: 'datos', lenguajes: ['SQL (SQLite o D1)'], porque: 'Guardar clientes, ventas o usuarios necesita tablas con relaciones y consultas; un archivo JSON se rompe al crecer.' });
  } else if (esWeb) evitar.push('Servidor y base de datos: nada del pedido necesita guardar datos; no se agregan.');
  if (login) capas.push({ capa: 'seguridad', lenguajes: ['JavaScript o Python en el servidor'], porque: 'Contraseñas con hash (PBKDF2/Argon2, nunca en texto), sesiones con caducidad, validar todo en el servidor, límite de intentos, HTTPS y secretos fuera del código.' });
  if (pagos) { capas.push({ capa: 'pagos', lenguajes: ['la API de un proveedor (Stripe, PayPal…)'], porque: 'Nunca se guardan tarjetas: lo hace el proveedor y el servidor solo confirma el pago.' }); autorizacion.push('Los pagos pueden tener costos externos (comisiones, cuenta del proveedor): pedirle permiso a Matías antes de conectarlos.'); }
  if (ia) { capas.push({ capa: 'ia', lenguajes: ['Python'], porque: 'Es donde viven numpy, pandas y los modelos; para solo conversar con una IA basta llamar su API gratis desde el servidor.' }); autorizacion.push('Si la IA usa una API de pago, pedir permiso: Matías solo usa servicios gratis.'); }
  if (rapido) capas.push({ capa: 'rendimiento', lenguajes: ['Rust'], porque: 'Rust corre tan rápido como C, sin errores de memoria, y ya está instalado; C o C++ si hay que unirse a código viejo.' });
  if (juego) capas.push({ capa: 'juego', lenguajes: rapido ? ['C++ o C#'] : ['JavaScript (canvas)'], porque: rapido ? 'Un juego exigente necesita un motor rápido.' : 'Un juego sencillo corre directo en el navegador, sin instalar nada.' });
  if (movil) capas.push({ capa: 'móvil', lenguajes: tiene(/\b(iphone|ios)\b/) ? ['Swift'] : tiene(/\bandroid\b/) ? ['Kotlin'] : ['Dart con Flutter'], porque: 'Cada sistema tiene su lenguaje propio; Flutter sirve para hacer una sola app para los dos.' });
  if (auto) capas.push({ capa: 'automatización', lenguajes: ['PowerShell o Python'], porque: 'PowerShell conoce Windows de fábrica; Python es mejor si hay que procesar datos o leer internet.' });
  if (mates) capas.push({ capa: 'análisis', lenguajes: ['Python'], porque: 'pandas y matplotlib hacen lo que MATLAB y R, y Python sí está en la laptop.' });
  if (cadena) { capas.push({ capa: 'contratos', lenguajes: ['Solidity'], porque: 'Es el lenguaje de los contratos de Ethereum.' }); autorizacion.push('Desplegar un contrato cuesta dinero real (gas): pedir permiso antes; solo se prueba en red de pruebas.'); }
  if (!capas.length) capas.push({ capa: 'general', lenguajes: ['Python'], porque: 'Para algo sin pistas claras: lo más fácil de probar y leer. Pregúntale a Matías qué necesita antes de elegir.' });
  return { capas, lenguajes: [...new Set(capas.flatMap(c => c.lenguajes))], evitar, autorizacion, multilenguaje: new Set(capas.flatMap(c => c.lenguajes.map(l => l.split(' ')[0]))).size > 1 };
}

/* ¿Cómo está cada lenguaje? comprobado (corrió de verdad) > falló la prueba > estudiado (hay habilidades o saberes) > pendiente */
export function estadoDeLenguajes(pruebas, textosEstudio) {
  const pr = Object.fromEntries((pruebas || []).map(p => [p.lenguaje, p])), est = sinAc((textosEstudio || []).join(' \n '));
  const alias = { c: ['lenguaje c', ' en c ', 'compilar c'], cpp: ['c++'], csharp: ['c#', 'csharp'], r: ['lenguaje r'], go: ['golang', 'lenguaje go'], dart: ['dart', 'flutter'] };
  return Object.entries(LENGUAJES).map(([id, l]) => {
    const p = pr[id], nom = sinAc(l.nombre), pistas = alias[id] || [nom];
    const estudiado = pistas.some(a => est.includes(a));
    let estado = 'pendiente';
    if (p && p.ok) estado = 'comprobado'; else if (p && !p.ok) estado = 'fallo-prueba'; else if (estudiado) estado = 'estudiado';
    return { id, lenguaje: l.nombre, ejecuta: l.donde, para: l.para, estado, estudiado, prueba: p ? { ok: !!p.ok, donde: p.donde, cuando: p.cuando, salida: p.salida, intentos: p.intentos } : null };
  });
}

export const salidaCorrecta = s => /XIOM-OK\s+42/.test(String(s || ''));
export function lenguajeDePrueba(id) { return LENGUAJES[id] && LENGUAJES[id].prueba ? LENGUAJES[id] : null; }
export function aIdLenguaje(nombre) {
  const q = sinAc(nombre).replace(/\s+/g, '');
  const m = { 'c++': 'cpp', 'c#': 'csharp', csharp: 'csharp', js: 'javascript', node: 'javascript', ts: 'typescript', py: 'python', rs: 'rust', rb: 'ruby', sh: 'bash', ps1: 'powershell', golang: 'go', pwsh: 'powershell' };
  return m[q] || (LENGUAJES[q] ? q : (Object.entries(LENGUAJES).find(([, l]) => sinAc(l.nombre) === q) || [])[0] || '');
}
