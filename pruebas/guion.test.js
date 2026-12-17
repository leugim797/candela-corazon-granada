const test = require('node:test');
const assert = require('node:assert');

const { cadenasDeJs, crearComprobador } = require('../herramientas/comprobar-guion.js');

test('comprobar-guion ve las cadenas de dentro de una plantilla', () => {
  const fuente = "cuenta.textContent = `${total} ${total === 1 ? 'descubierta' : 'descubiertas'}`;";
  assert.deepStrictEqual(cadenasDeJs(fuente).map(cadena => cadena.texto), ['descubierta', 'descubiertas']);
});

test('comprobar-guion no da por bueno un título o un texto de interfaz metido dentro de otro', () => {
  const aprobado = crearComprobador('- **Whitfield** — «Dibujé La farola del mirador.»\n- «Nueva partida»\n');
  const [titulo] = cadenasDeJs("const puzle = { titulo: 'La farola' };");
  assert.strictEqual(aprobado(titulo), false);
  assert.strictEqual(aprobado({ texto: 'Nueva' }, true), false);
  assert.strictEqual(aprobado({ texto: 'Nueva partida' }, true), true);
  assert.strictEqual(aprobado({ texto: 'Dibujé La farola' }), true, 'un diálogo puede ser parte de la frase');
});
