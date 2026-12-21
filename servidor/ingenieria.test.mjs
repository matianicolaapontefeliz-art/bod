import assert from 'node:assert/strict';
import { identificarLenguaje as id, analizarArchivo, analizarProyecto, recomendarTecnologias as rec, estadoDeLenguajes, LENGUAJES, aIdLenguaje, salidaCorrecta } from './ingenieria.js';
let n = 0; const t = (nombre, f) => { try { f(); n++; } catch (e) { console.log('FALLA:', nombre, '\n  ', e.message); process.exitCode = 1; } };
const lang = (nombre, cod) => id(nombre, cod).id;

t('extensiones', () => { for (const [f, e] of [['a.py', 'python'], ['a.js', 'javascript'], ['a.ts', 'typescript'], ['A.java', 'java'], ['a.cpp', 'cpp'], ['a.cs', 'csharp'], ['a.php', 'php'], ['a.go', 'go'], ['a.rs', 'rust'], ['a.rb', 'ruby'], ['a.swift', 'swift'], ['a.kt', 'kotlin'], ['a.dart', 'dart'], ['a.sql', 'sql'], ['a.sh', 'bash'], ['a.ps1', 'powershell'], ['a.R', 'r'], ['a.scala', 'scala'], ['a.lua', 'lua'], ['a.ex', 'elixir'], ['a.sol', 'solidity'], ['a.html', 'html'], ['a.css', 'css']]) assert.equal(lang(f, ''), e, f); });
t('sin extensión: por sintaxis', () => {
  assert.equal(lang('codigo', 'def hola(x):\n    print(x)\nif __name__ == "__main__":\n    hola(1)'), 'python');
  assert.equal(lang('x', '#include <stdio.h>\nint main(void){ printf("hi"); return 0; }'), 'c');
  assert.equal(lang('x', '#include <iostream>\nint main(){ std::cout << 1; }'), 'cpp');
  assert.equal(lang('x', 'fn main() { let mut a = 1; println!("{}", a); }'), 'rust');
  assert.equal(lang('x', 'pragma solidity ^0.8.0;\ncontract A { }'), 'solidity');
  assert.equal(lang('x', 'package main\nimport "fmt"\nfunc main() { fmt.Println(1) }'), 'go');
  assert.equal(lang('x', 'SELECT nombre FROM clientes WHERE id = 1'), 'sql');
  assert.equal(lang('x', '<?php echo "hola"; ?>'), 'php');
  assert.equal(lang('x', 'const a = 1;\nconsole.log(a);'), 'javascript');
});
t('#! manda', () => { assert.equal(lang('script', '#!/usr/bin/env python3\nprint(1)'), 'python'); assert.equal(lang('s', '#!/bin/bash\necho hi'), 'bash'); assert.equal(lang('s', '#!/usr/bin/env node\nconsole.log(1)'), 'javascript'); });
t('.h y .m ambiguos usan el código', () => { assert.equal(lang('a.h', '#include <stdio.h>\nint main(void){printf("a");}'), 'c'); assert.equal(lang('a.m', 'function y = f(x)\n  y = zeros(3);\n  disp(y)\nend'), 'matlab'); });
t('desconocido no inventa', () => { const r = id('algo.zzz', 'blah blah'); assert.equal(r.desconocido, true); assert.equal(r.id, ''); assert.equal(r.confianza, 0); });
t('json no es lenguaje', () => { const r = id('datos.json', '{}'); assert.equal(r.noEsLenguaje, true); assert.equal(r.id, ''); });
t('frameworks y dependencias JS', () => {
  const r = analizarArchivo('App.jsx', "import React, { useState } from 'react';\nimport axios from 'axios';\nimport './x.css';\nimport { a } from '@scope/pkg/sub';\nexport default function App(){ const [a,b]=useState(0); }");
  assert.ok(r.frameworks.includes('React')); assert.deepEqual(r.dependencias.sort(), ['@scope/pkg', 'axios', 'react']);
});
t('frameworks Python y librerías', () => { const r = analizarArchivo('app.py', 'from flask import Flask\nimport pandas as pd\nimport os\napp = Flask(__name__)'); assert.ok(r.frameworks.includes('Flask') && r.frameworks.includes('pandas')); assert.ok(r.dependencias.includes('flask')); });
t('package.json: dependencias y versiones', () => { const r = analizarArchivo('package.json', JSON.stringify({ dependencies: { express: '^4.18.2' }, devDependencies: { vitest: '1.0.0' }, engines: { node: '>=20' } })); assert.deepEqual(r.dependencias.sort(), ['express@^4.18.2', 'vitest@1.0.0']); assert.ok(r.versiones[0].includes('Node')); assert.ok(r.frameworks.includes('Express')); });
t('package.json roto avisa', () => { assert.ok(analizarArchivo('package.json', '{ no es json').aviso); });
t('requirements.txt', () => { const r = analizarArchivo('requirements.txt', '# hola\nflask==2.3.1\nnumpy>=1.24\nrequests\n'); assert.deepEqual(r.dependencias.sort(), ['flask@==2.3.1', 'numpy@>=1.24', 'requests']); });
t('Cargo.toml', () => { const r = analizarArchivo('Cargo.toml', '[package]\nname="a"\nedition = "2021"\n[dependencies]\nserde = "1.0"\ntokio = { version = "1.35", features = ["full"] }\n'); assert.deepEqual(r.dependencias.sort(), ['serde@1.0', 'tokio@1.35']); assert.ok(r.versiones[0].includes('2021')); });
t('go.mod', () => { const r = analizarArchivo('go.mod', 'module x\n\ngo 1.22\n\nrequire (\n\tgithub.com/gin-gonic/gin v1.9.1\n)\n'); assert.ok(r.dependencias.includes('github.com/gin-gonic/gin@v1.9.1')); assert.ok(r.versiones[0].includes('1.22')); });
t('proyecto con varios lenguajes', () => {
  const p = analizarProyecto([{ nombre: 'index.html', texto: '<!DOCTYPE html><html><div class="container btn btn-primary"></div></html>' }, { nombre: 'styles.css', texto: ':root{--a:1} .x{color:red}' }, { nombre: 'script.js', texto: "fetch('data.json'); const a = 1; console.log(a);" }, { nombre: 'generar.py', texto: 'import sqlite3, json\ncon = sqlite3.connect(":memory:")\nprint("x")' }, { nombre: 'datos.sql', texto: 'CREATE TABLE a (id INT); INSERT INTO a VALUES (1);' }, { nombre: 'logo.png', texto: '' }, { nombre: 'plugin.zork', texto: 'x' }]);
  assert.deepEqual(p.lenguajes.map(l => l.id).sort(), ['css', 'html', 'javascript', 'python', 'sql']); assert.equal(p.multilenguaje, true);
  assert.ok(p.conexiones.some(c => c.includes('Python + SQL'))); assert.ok(p.frameworks.includes('Bootstrap'));
  assert.equal(p.desconocidos.length, 1); assert.equal(p.desconocidos[0].extension, 'zork');
});
t('recomendar: página simple NO lleva servidor ni framework', () => { const r = rec('hazme una página web para mi restaurante'); assert.deepEqual(r.lenguajes, ['HTML', 'CSS', 'JavaScript']); assert.ok(r.evitar.length >= 1); assert.equal(r.multilenguaje, true); assert.ok(!r.capas.some(c => c.capa === 'servidor')); });
t('recomendar: tienda con login y pagos', () => { const r = rec('una tienda con usuarios, login y pagos con tarjeta'); const cs = r.capas.map(c => c.capa); for (const c of ['frontend', 'servidor', 'datos', 'seguridad', 'pagos']) assert.ok(cs.includes(c), c); assert.ok(r.autorizacion.length >= 1); });
t('recomendar: IA usa Python', () => { const r = rec('un chatbot con inteligencia artificial para clasificar mensajes'); assert.ok(r.lenguajes.includes('Python')); });
t('recomendar: rendimiento -> Rust', () => { assert.ok(rec('un programa para procesar millones de filas muy rápido').lenguajes.includes('Rust')); });
t('recomendar: app móvil por plataforma', () => { assert.ok(rec('una app para iphone').lenguajes.includes('Swift')); assert.ok(rec('una app android').lenguajes.includes('Kotlin')); });
t('recomendar: blockchain pide autorización', () => { const r = rec('un contrato inteligente con solidity'); assert.ok(r.lenguajes.includes('Solidity')); assert.ok(r.autorizacion.length); });
t('recomendar: automatizar', () => { assert.ok(rec('quiero automatizar y ordenar archivos de mi PC').lenguajes.includes('PowerShell o Python')); });
t('recomendar: sin pistas no inventa un stack', () => { const r = rec('agrega otro lenguaje de programación'); assert.equal(r.capas.length, 1); assert.equal(r.capas[0].capa, 'general'); assert.ok(!r.lenguajes.includes('HTML')); });
t('estado: comprobado vs estudiado vs pendiente', () => {
  const e = Object.fromEntries(estadoDeLenguajes([{ lenguaje: 'python', ok: 1, donde: 'laptop' }, { lenguaje: 'go', ok: 0, donde: 'remoto' }], ['habilidad sobre rust empezar', 'curso de java']).map(x => [x.id, x.estado]));
  assert.equal(e.python, 'comprobado'); assert.equal(e.go, 'fallo-prueba'); assert.equal(e.rust, 'estudiado'); assert.equal(e.java, 'estudiado'); assert.equal(e.lua, 'pendiente');
});
t('cada lenguaje ejecutable tiene su prueba que da XIOM-OK', () => { for (const [id, l] of Object.entries(LENGUAJES)) if (l.donde !== 'ninguno') assert.ok(l.prueba && /XIOM-OK/.test(l.prueba), id); assert.ok(salidaCorrecta('XIOM-OK 42')); assert.ok(salidaCorrecta('XIOM-OK\t42')); assert.ok(!salidaCorrecta('XIOM-OK 41')); });
t('nombres', () => { assert.equal(aIdLenguaje('C++'), 'cpp'); assert.equal(aIdLenguaje('c#'), 'csharp'); assert.equal(aIdLenguaje('Python'), 'python'); assert.equal(aIdLenguaje('js'), 'javascript'); assert.equal(aIdLenguaje('cobol'), ''); });
console.log(process.exitCode ? 'HAY FALLAS' : 'TODAS PASAN: ' + n + ' pruebas');
