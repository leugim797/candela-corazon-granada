// CA-0-07: comprobar-arquitectura.js detecta cada infracción plantada en un proyecto temporal.
'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const RAIZ = path.join(__dirname, '..');
const COMPROBADOR = path.join(RAIZ, 'herramientas', 'comprobar-arquitectura.js');

// Crea un proyecto de usar y tirar con esos archivos, lo comprueba y lo borra.
function comprobar(archivos) {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'arquitectura-'));
  try {
    for (const [ruta, contenido] of Object.entries(archivos)) {
      fs.mkdirSync(path.dirname(path.join(carpeta, ruta)), { recursive: true });
      fs.writeFileSync(path.join(carpeta, ruta), contenido);
    }
    const { status, stdout, stderr } = spawnSync(process.execPath, [COMPROBADOR, carpeta], { encoding: 'utf8' });
    return { codigo: status, salida: stdout + stderr };
  } finally {
    fs.rmSync(carpeta, { recursive: true, force: true });
  }
}

const INFRACCIONES = [
  ['DOM en la lógica (document)', 'js/logica/puzle.js', 'document.title = "x";', /DOM: document/],
  ['DOM en la lógica (window)', 'js/logica/puzle.js', 'const ancho = window.innerWidth;', /DOM: window/],
  ['DOM dentro de una plantilla', 'js/logica/puzle.js', 'const t = `a ${localStorage.length} b`;', /DOM: localStorage/],
  ['import de módulos', 'js/interfaz/escena.js', 'import { a } from "./a.js";', /usa import/],
  ['export de módulos', 'js/logica/puzle.js', 'export const a = 1;', /usa export/],
  ['fetch', 'js/interfaz/escena.js', 'fetch("datos.json");', /usa fetch/],
  ['window.fetch', 'js/interfaz/escena.js', 'window.fetch("datos.json");', /usa fetch/],
  ['DOM tras el operador de propagación', 'js/logica/puzle.js', "const a = [...document.querySelectorAll('li')];", /DOM: document/],
  ['fetch tras el operador de propagación', 'js/interfaz/escena.js', 'const a = [...fetch(u)];', /usa fetch/],
  ['DOM antes de los dos puntos de un ternario', 'js/logica/puzle.js', 'const a = ok ? window : null;', /DOM: window/],
  ['globalThis.document', 'js/logica/puzle.js', 'globalThis.document.title = "x";', /DOM: document/],
  ['self.window', 'js/logica/puzle.js', 'const a = self.window;', /DOM: window/],
  ['script de tipo módulo','index.html', '<script type="module" src="js/a.js"></script>', /type="module"/],
  ['fetch dentro de index.html', 'index.html', '<script>fetch("a")</script>', /usa fetch/],
  ['nombre con mayúsculas', 'assets/fondos/Taller.webp', '', /minúsculas/],
  ['nombre con tildes', 'js/datos/diálogos.js', '', /minúsculas/],
  ['carpeta con mayúsculas', 'css/Base/estilo.css', '', /minúsculas/],
  ['ruta de assets que no existe', 'js/datos/escenas.js', 'const fondo = "assets/fondos/nada.webp";', /no existe/],
];

for (const [nombre, ruta, contenido, motivo] of INFRACCIONES) {
  test(`CA-0-07 detecta ${nombre}`, () => {
    const { codigo, salida } = comprobar({ [ruta]: contenido });
    assert.notStrictEqual(codigo, 0, salida);
    assert.ok(salida.includes(ruta), `falta el archivo en: ${salida}`);
    assert.match(salida, motivo);
  });
}

test('CA-0-07 acepta un proyecto correcto', () => {
  const { codigo, salida } = comprobar({
    'index.html': '<!-- fetch --><script src="js/logica/puzle.js"></script>',
    'js/logica/puzle.js': [
      '// No usar document ni fetch aquí',
      '/* export, import */',
      'const texto = "El document de tu window: import, export y fetch";',
      'const patron = /["\'`]window/g;',
      'const ficha = { window: 1, location: texto };',
      'if (typeof module !== "undefined") module.exports = { texto, patron, ficha };',
    ].join('\n'),
    'js/datos/escenas.js': 'const fondo = "assets/fondos/taller.webp";',
    'assets/fondos/taller.webp': '',
    'assets/fuentes/OFL.txt': '',
    'originales/Foto Grande.PNG': '',
    'referencias/Boceto.jpg': '',
  });
  assert.strictEqual(codigo, 0, salida);
});

test('CA-0-07 termina bien aunque no exista js/', () => {
  assert.strictEqual(comprobar({}).codigo, 0);
});

test('CA-0-07 el proyecto actual cumple la arquitectura', () => {
  const { status, stderr } = spawnSync(process.execPath, [COMPROBADOR, RAIZ], { encoding: 'utf8' });
  assert.strictEqual(status, 0, stderr);
});
