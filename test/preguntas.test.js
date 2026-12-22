// Comprueba que la respuesta marcada de cada bala coincide con lo que hace JavaScript.
const assert = require('assert');
const PREGUNTAS = require('../js/preguntas.js');

for (const { codigo, real } of PREGUNTAS.flat()) {
  assert.strictEqual(Boolean((0, eval)(`"use strict";\n${codigo}`)), real, codigo);
}
console.log(`OK: ${PREGUNTAS.flat().length} preguntas correctas`);
