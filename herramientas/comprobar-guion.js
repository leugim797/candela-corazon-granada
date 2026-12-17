#!/usr/bin/env node
// Comprueba que todos los textos del juego (index.html y js/) están tal cual en GUION-DIALOGOS.md.
// Uso: node herramientas/comprobar-guion.js   (sale con 1 y lista lo que falte, con archivo:línea)
// Diálogos, comentarios y fichas pueden ser parte de una frase del guion. La interfaz, los títulos y los nombres
// tienen que estar enteros: una línea, una cita «» o, solo títulos y nombres, una negrita o unas comillas "".
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const GENERADOS = ['js/datos/subtitulos.js'];
const ARCHIVO_INTRO = 'js/datos/intro.js';
// Cadenas que empiezan por mayúscula pero no se ven en pantalla.
const NO_SON_TEXTO = new Set(['Escape', 'Enter', 'Alegreya', 'Alegreya SC', 'Alegreya SC, serif', 'Neutral', 'II', 'III']);
// Textos visibles en minúscula y sin tildes: no se distinguen solos de una clase CSS. Añadir aquí los nuevos.
const EN_MINUSCULA = new Set(['descubierta', 'descubiertas', 'cerrado por ahora', 'algo nuevo']);
// Plantillas cuyo resultado se conoce: se comprueba cada texto posible.
const EXPANSIONES = { 'Acto …': ['Acto I', 'Acto II', 'Acto III'] };

// Sin marcas de Markdown ni saltos: así se compara con lo que se ve.
const limpiar = texto => texto.replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();
const sinComillas = texto => texto.replace(/^«(.*)»$/, '$1');

// El texto debe aparecer entero, no como trozo de otra palabra.
function estaEn(guion, texto) {
  const buscado = sinComillas(limpiar(texto));
  const escapado = buscado.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const antes = /^[\p{L}\p{N}]/u.test(buscado) ? '(?<![\\p{L}\\p{N}])' : '';
  const despues = /[\p{L}\p{N}]$/u.test(buscado) ? '(?![\\p{L}\\p{N}])' : '';
  return new RegExp(antes + escapado + despues, 'u').test(guion);
}

// Contenido de cada «», también las que llevan otras dentro.
function citasDe(texto) {
  const abiertas = [];
  const citas = [];
  for (const { 0: signo, index } of texto.matchAll(/[«»]/g)) {
    if (signo === '«') abiertas.push(index + 1);
    else if (abiertas.length) citas.push(texto.slice(abiertas.pop(), index));
  }
  return citas;
}

// Devuelve si una cadena del juego está aprobada en el guion. `exacta` para interfaz; `nombre` para títulos y nombres.
function crearComprobador(guionCrudo) {
  const seguido = limpiar(guionCrudo);
  const sinMarcas = linea => limpiar(linea.replace(/^\s*(?:[#>+-]+\s+)*(?:\d+[a-z]?\.\s+)?/, ''));
  const lineas = guionCrudo.split('\n');
  // Los encabezados organizan el guion: valen para títulos y nombres, no para interfaz. Sin su "(Candela sola…)".
  const esEncabezado = linea => linea.startsWith('#');
  const enteras = new Set([...lineas.filter(linea => !esEncabezado(linea)).map(sinMarcas), ...citasDe(seguido)]);
  const encabezados = new Set(lineas.filter(esEncabezado).map(linea => sinMarcas(linea).replace(/ \([^)]*\)$/, '')));
  const declaradas = new Set([...guionCrudo.matchAll(/\*\*([^*]+)\*\*|"([^"\n]+)"/g)]
    .map(([, negrita, entrecomillado]) => limpiar(negrita ?? entrecomillado)));

  return ({ texto, trozos = [texto], nombre = false }, exacta = false) => {
    if (!exacta && !nombre) return trozos.every(trozo => estaEn(seguido, trozo));
    const buscado = limpiar(texto);
    return [buscado, sinComillas(buscado)]
      .some(forma => enteras.has(forma) || (nombre && (declaradas.has(forma) || encabezados.has(forma))));
  };
}

// Texto visible: con alguna letra y que empiece como una frase, o que lleve tildes o signos del castellano.
// Lo demás (ids, rutas, clases, selectores) va en minúsculas y sin ellos.
function pareceTexto(cadena) {
  const texto = cadena.trim();
  if (EN_MINUSCULA.has(texto)) return true;
  if (!/\p{L}{2}/u.test(texto) || NO_SON_TEXTO.has(texto)) return false;
  // Fuera rutas, selectores, trazados, ids de comentario (PN-farola) y formas Unicode (NFD).
  if (/^(assets|data:)|[<>{}]|\[data-|^M-?\d|url\(|^[A-Z]{2}-[a-z]|^NF[CDK]+$/.test(texto)) return false;
  return /^[\p{Lu}«¿¡("‹]/u.test(texto) || /[áéíóúñ¿¡«»…]/u.test(texto) || / (engranaje|de|la|el)( |$)/.test(texto);
}

const numeroDeLinea = (fuente, indice) => fuente.slice(0, indice).split('\n').length;

// Cadenas de un archivo JS, saltando comentarios y expresiones regulares. De las plantillas salen la frase entera
// (con «…» en lo variable) y las cadenas que haya dentro de cada ${...}.
function cadenasDeJs(fuente) {
  const patron = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|(?<=[(,=:]\s*)\/(?:\\.|\[(?:\\.|[^\]])*\]|[^/\\\n])+\/[a-z]*|'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|[^`\\])*)`/g;
  const cadenas = [];
  for (const hallazgo of fuente.matchAll(patron)) {
    const [, simple, doble, plantilla] = hallazgo;
    const cadena = simple ?? doble ?? plantilla;
    if (cadena === undefined) continue;
    const linea = numeroDeLinea(fuente, hallazgo.index);
    if (plantilla !== undefined) {
      for (const interior of plantilla.matchAll(/\$\{([^}]*)\}/g)) {
        const desfase = linea + numeroDeLinea(plantilla, interior.index) - 2;
        cadenas.push(...cadenasDeJs(interior[1]).map(dentro => ({ ...dentro, linea: dentro.linea + desfase })));
      }
      // Las plantillas con etiquetas son dibujos SVG, no texto.
      if (plantilla.includes('<')) continue;
    }
    const entera = plantilla === undefined ? cadena : cadena.replace(/\$\{[^}]*\}/g, '…');
    const texto = entera.replace(/\\(.)/g, '$1').trim();
    if (!pareceTexto(plantilla === undefined ? texto : texto.replaceAll('…', ' '))) continue;
    // Título o nombre: propiedad `titulo`/`nombre`, o segundo argumento de zona() y figura().
    const nombre = /(\b(nombre|titulo):|\b(zona|figura)\(\s*'[^']*',)\s*$/.test(fuente.slice(0, hallazgo.index));
    for (const posible of EXPANSIONES[texto] ?? [texto]) {
      const trozos = plantilla === undefined || EXPANSIONES[texto]
        ? [posible] : posible.split('…').filter(trozo => /\p{L}{2}/u.test(trozo));
      cadenas.push({ texto: posible, linea, trozos, nombre });
    }
  }
  return cadenas;
}

// Texto entre etiquetas y atributos que se leen (aria-label, alt, title, placeholder).
function cadenasDeHtml(fuente) {
  const sinComentarios = fuente.replace(/<!--[\s\S]*?-->/g, comentario => comentario.replace(/[^\n]/g, ' '));
  const cadenas = [];
  const anadir = (texto, indice) => {
    if (/\p{L}/u.test(texto)) cadenas.push({ texto: limpiar(texto), linea: numeroDeLinea(sinComentarios, indice) });
  };
  for (const hallazgo of sinComentarios.matchAll(/>([^<]+)</g)) {
    const [, contenido] = hallazgo;
    anadir(contenido, hallazgo.index + 1 + contenido.length - contenido.trimStart().length);
  }
  for (const hallazgo of sinComentarios.matchAll(/\s(aria-label|alt|title|placeholder)="([^"]*)"/g)) {
    anadir(hallazgo[2], hallazgo.index + 1);
  }
  return cadenas;
}

function archivosJs(carpeta) {
  return fs.readdirSync(path.join(RAIZ, carpeta), { withFileTypes: true }).flatMap(entrada => {
    const ruta = `${carpeta}/${entrada.name}`;
    if (entrada.isDirectory()) return archivosJs(ruta);
    return ruta.endsWith('.js') && !GENERADOS.includes(ruta) ? [ruta] : [];
  });
}

// Las frases «Narrador: «…»» de GUION-VIDEOS.md, una por línea.
const lineasDeNarrador = videos => [...videos.matchAll(/^Narrador: («.*»)\s*$/gm)].map(([, frase]) => frase).join('\n');

// Lista de textos que no están en el guion: { texto, archivo, linea }.
function textosQueFaltan() {
  const aprobado = crearComprobador(fs.readFileSync(path.join(RAIZ, 'GUION-DIALOGOS.md'), 'utf8'));
  const narrador = crearComprobador(lineasDeNarrador(fs.readFileSync(path.join(RAIZ, 'GUION-VIDEOS.md'), 'utf8')));
  return ['index.html', ...archivosJs('js')].flatMap(archivo => {
    const fuente = fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
    const cadenas = archivo.endsWith('.html') ? cadenasDeHtml(fuente) : cadenasDeJs(fuente);
    // Interfaz: lo que no sale de js/datos/.
    const exacta = !archivo.startsWith('js/datos/');
    // La introducción se coteja con las frases del narrador, enteras.
    const aprueba = archivo === ARCHIVO_INTRO ? cadena => narrador(cadena, true) : cadena => aprobado(cadena, exacta);
    return cadenas.filter(cadena => !aprueba(cadena)).map(({ texto, linea }) => ({ texto, linea, archivo }));
  });
}

if (require.main === module) {
  const faltan = textosQueFaltan();
  for (const { archivo, linea, texto } of faltan) console.log(`${archivo}:${linea} «${texto}»`);
  console.log(faltan.length ? `\n${faltan.length} textos no están en GUION-DIALOGOS.md.` : 'Guion: todos los textos están.');
  process.exitCode = faltan.length ? 1 : 0;
}

module.exports = { textosQueFaltan, cadenasDeJs, cadenasDeHtml, crearComprobador };
