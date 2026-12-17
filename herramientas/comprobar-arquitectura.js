#!/usr/bin/env node
// Comprueba las reglas de arquitectura del juego. Termina con código 1 si alguna se rompe.
// Uso: node herramientas/comprobar-arquitectura.js [carpeta-del-proyecto]
'use strict';

const fs = require('node:fs');
const path = require('node:path');

// Solo se revisa lo que forma la app: originales/, referencias/, pruebas/ y herramientas/ quedan fuera.
const CARPETAS_APP = ['css', 'js', 'assets'];
const NOMBRE_VALIDO = /^[a-z0-9._-]+$/;
// Archivos que por convención van en mayúsculas.
const NOMBRE_CONVENCIONAL = /^(OFL|LICENSE|README)\b|\.md$/;

const GLOBALES_DOM = ['document', 'window', 'navigator', 'localStorage', 'sessionStorage', 'location', 'history',
  'alert', 'confirm', 'prompt', 'getComputedStyle', 'requestAnimationFrame', 'addEventListener', 'DOMParser',
  'HTMLElement', 'Element', 'Node', 'Event', 'CustomEvent', 'Image', 'Audio'];

function listarArchivos(carpeta) {
  if (!fs.existsSync(carpeta)) return [];
  return fs.readdirSync(carpeta, { withFileTypes: true }).flatMap(entrada => {
    const ruta = path.join(carpeta, entrada.name);
    return entrada.isDirectory() ? listarArchivos(ruta) : [ruta];
  });
}

// Separa el código de los comentarios y de las cadenas, para no confundir un texto del guion con código.
// Devuelve el código con las cadenas vacías (conserva las líneas) y la lista de cadenas literales.
function analizarCodigo(fuente) {
  let codigo = '';
  const cadenas = [];
  const llavesDePlantilla = []; // llaves abiertas dentro de cada ${...}
  let posicion = 0;

  const saltos = texto => texto.replace(/[^\n]/g, '');
  const puedeEmpezarExpresionRegular = () =>
    /(^|[(,=:[!&|?{};+\-*%<>~^]|\b(return|typeof|case|in|of|delete|void|throw|new))\s*$/.test(codigo.slice(-20));

  // Lee desde posicion hasta el delimitador de cierre, respetando los escapes.
  function leerHasta(cierre) {
    let contenido = '';
    while (posicion < fuente.length && fuente[posicion] !== cierre) {
      if (fuente[posicion] === '\\') contenido += fuente[posicion++];
      contenido += fuente[posicion++] ?? '';
    }
    posicion++;
    return contenido;
  }

  function leerPlantilla() {
    let contenido = '';
    while (posicion < fuente.length) {
      if (fuente[posicion] === '`') { posicion++; break; }
      if (fuente.startsWith('${', posicion)) {
        posicion += 2;
        llavesDePlantilla.push(0);
        codigo += saltos(contenido) + ' (';
        return;
      }
      if (fuente[posicion] === '\\') contenido += fuente[posicion++];
      contenido += fuente[posicion++] ?? '';
    }
    cadenas.push(contenido);
    codigo += saltos(contenido) + '""';
  }

  while (posicion < fuente.length) {
    const caracter = fuente[posicion];
    if (fuente.startsWith('//', posicion)) {
      const fin = fuente.indexOf('\n', posicion);
      posicion = fin < 0 ? fuente.length : fin;
    } else if (fuente.startsWith('/*', posicion)) {
      const fin = fuente.indexOf('*/', posicion + 2);
      const siguiente = fin < 0 ? fuente.length : fin + 2;
      codigo += ' ' + saltos(fuente.slice(posicion, siguiente));
      posicion = siguiente;
    } else if (caracter === '"' || caracter === "'") {
      posicion++;
      cadenas.push(leerHasta(caracter));
      codigo += '""';
    } else if (caracter === '`') {
      posicion++;
      leerPlantilla();
    } else if (caracter === '/' && puedeEmpezarExpresionRegular()) {
      posicion++;
      let enClase = false;
      while (posicion < fuente.length && fuente[posicion] !== '\n' && (enClase || fuente[posicion] !== '/')) {
        if (fuente[posicion] === '\\') posicion++;
        else if (fuente[posicion] === '[') enClase = true;
        else if (fuente[posicion] === ']') enClase = false;
        posicion++;
      }
      posicion++;
      codigo += '""';
    } else if (caracter === '}' && llavesDePlantilla.length && llavesDePlantilla.at(-1) === 0) {
      llavesDePlantilla.pop();
      posicion++;
      codigo += ') ';
      leerPlantilla();
    } else {
      if (llavesDePlantilla.length && caracter === '{') llavesDePlantilla[llavesDePlantilla.length - 1]++;
      if (llavesDePlantilla.length && caracter === '}') llavesDePlantilla[llavesDePlantilla.length - 1]--;
      codigo += caracter;
      posicion++;
    }
  }
  return { codigo, cadenas };
}

const numeroDeLinea = (texto, indice) => texto.slice(0, indice).split('\n').length;

// Busca usos de nombres globales: sueltos, tras "..." o colgando del objeto global (self.x, globalThis.x).
// Se descartan las propiedades de otros objetos (estado.x) y las claves ({ x: 1 }), no los ternarios (a ? x : b).
function usosGlobales(codigo, nombres, objetosGlobales) {
  const suelto = String.raw`(?<![\w$]|(?<!\.\.)\.)`; // ni parte de otra palabra ni tras un punto de propiedad
  const colgando = String.raw`(?<![\w$.])(?:${objetosGlobales.join('|')})\s*\??\.\s*`;
  const patron = new RegExp(`(?:${suelto}|${colgando})(${nombres.join('|')})(?![\\w$])`, 'g');
  const esClave = hallazgo => /^\s*:/.test(codigo.slice(hallazgo.index + hallazgo[0].length))
    && /[{,]\s*$/.test(codigo.slice(0, hallazgo.index));
  return [...codigo.matchAll(patron)].filter(hallazgo => !esClave(hallazgo))
    .map(hallazgo => ({ nombre: hallazgo[1], linea: numeroDeLinea(codigo, hallazgo.index) }));
}

// Módulos ES y fetch no funcionan abriendo index.html con file://.
function motivosDeCarga(codigo) {
  const modulos = usosGlobales(codigo, ['import', 'export'], [])
    .map(({ nombre, linea }) => `usa ${nombre} (módulos ES) (línea ${linea})`);
  const peticiones = usosGlobales(codigo, ['fetch'], ['window', 'globalThis', 'self'])
    .map(({ linea }) => `usa fetch (línea ${linea})`);
  return [...modulos, ...peticiones];
}

// La lógica tiene que poder probarse en Node, así que no puede tocar el navegador.
function motivosDeDom(codigo) {
  return usosGlobales(codigo, GLOBALES_DOM, ['globalThis', 'self'])
    .map(({ nombre, linea }) => `la lógica usa el DOM: ${nombre} (línea ${linea})`);
}

function comprobarArquitectura(raiz) {
  const infracciones = [];
  const relativa = ruta => path.relative(raiz, ruta).split(path.sep).join('/');
  const anotar = (ruta, motivo) => infracciones.push(`${relativa(ruta)}: ${motivo}`);

  const paginas = fs.readdirSync(raiz, { withFileTypes: true })
    .filter(entrada => entrada.isFile() && /\.(html|css|js)$/i.test(entrada.name))
    .map(entrada => path.join(raiz, entrada.name));
  const archivosApp = [...paginas, ...CARPETAS_APP.flatMap(carpeta => listarArchivos(path.join(raiz, carpeta)))];

  for (const ruta of archivosApp) {
    const partes = relativa(ruta).split('/');
    if (partes.some(parte => !NOMBRE_VALIDO.test(parte) && !NOMBRE_CONVENCIONAL.test(parte))) {
      anotar(ruta, 'el nombre debe ir en minúsculas, sin tildes ni espacios');
    }

    const enApp = paginas.includes(ruta) || partes[0] === 'js';
    if (!enApp) continue;

    if (/\.mjs$/i.test(ruta)) anotar(ruta, 'es un módulo ES (.mjs)');
    if (/\.html$/i.test(ruta)) {
      // En las páginas se miran el tipo de cada <script> y el código que lleven dentro.
      const html = fs.readFileSync(ruta, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
      for (const [, atributos, contenido] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        if (/\btype\s*=\s*["']?module\b/i.test(atributos)) anotar(ruta, 'carga un <script type="module">');
        motivosDeCarga(analizarCodigo(contenido).codigo).forEach(motivo => anotar(ruta, motivo));
      }
    } else if (/\.m?js$/i.test(ruta)) {
      const { codigo, cadenas } = analizarCodigo(fs.readFileSync(ruta, 'utf8'));
      motivosDeCarga(codigo).forEach(motivo => anotar(ruta, motivo));
      if (partes[1] === 'logica') motivosDeDom(codigo).forEach(motivo => anotar(ruta, motivo));
      if (partes[1] === 'datos') {
        // Las rutas de los datos se resuelven desde index.html, en la raíz.
        for (const cadena of cadenas) {
          const citada = cadena.match(/^(?:\.\/)?(assets\/[^?#]+\.\w+)(?:[?#].*)?$/)?.[1];
          if (citada && !fs.existsSync(path.join(raiz, citada))) anotar(ruta, `cita un archivo que no existe: ${citada}`);
        }
      }
    }
  }
  return infracciones;
}

if (require.main === module) {
  const raiz = path.resolve(process.argv[2] ?? path.join(__dirname, '..'));
  if (!fs.existsSync(raiz)) {
    console.error(`No existe la carpeta ${raiz}`);
    process.exit(1);
  }
  const infracciones = comprobarArquitectura(raiz);
  if (infracciones.length) {
    console.error(infracciones.join('\n'));
    console.error(`Arquitectura: ${infracciones.length} infracción(es).`);
    process.exitCode = 1;
  } else {
    console.log('Arquitectura: correcta.');
  }
}

module.exports = { comprobarArquitectura, analizarCodigo };
