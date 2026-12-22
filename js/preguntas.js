// Cada bala: codigo (la última expresión decide), real (¿es truthy?) y explicación.
// Para añadir preguntas, escríbelas aquí y ejecuta: node test/preguntas.test.js
const b = (codigo, real, explicacion) => ({ codigo, real, explicacion });

const PREGUNTAS = [
  // Nivel 1: tipos, comparaciones y truthy/falsy
  [
    b('5 > 3', true, '5 es mayor que 3, así que da true.'),
    b('10 === "10"', false, '=== compara valor y tipo: número y texto son distintos.'),
    b('10 == "10"', true, '== convierte los tipos antes de comparar.'),
    b('""', false, 'El texto vacío es falsy.'),
    b('"0"', true, 'Un texto con contenido es truthy, aunque sea "0".'),
    b('0', false, 'El número 0 es falsy.'),
    b('null', false, 'null es falsy.'),
    b('undefined', false, 'undefined es falsy.'),
    b('[]', true, 'Un array vacío es un objeto, y los objetos son truthy.'),
    b('!true', false, '! invierte el booleano.'),
    b('7 % 2 === 1', true, '% da el resto: 7 entre 2 sobra 1.'),
    b('let x = 4;\nx += 2;\nx === 6', true, 'x += 2 es lo mismo que x = x + 2.'),
    b('typeof "hola" === "string"', true, 'typeof devuelve el tipo como texto.'),
    b('4 !== 4', false, '!== significa "distinto"; 4 no es distinto de 4.'),
  ],
  // Nivel 2: operadores, textos, arrays y bucles
  [
    b('true && false', false, '&& solo es verdadero si los dos lo son.'),
    b('false || "gato"', true, '|| devuelve el primer valor truthy: "gato".'),
    b('null ?? 0', false, '?? usa la derecha si la izquierda es null o undefined: da 0.'),
    b('"2" + 2 === 4', false, '+ con un texto concatena: da "22".'),
    b('"6" - 1 === 5', true, '- convierte el texto a número.'),
    b('const a = [1, 2, 3];\na.length === 3', true, 'length es el número de elementos.'),
    b('const a = [1, 2, 3];\na[3]', false, 'Los índices empiezan en 0: a[3] es undefined.'),
    b('const a = [5, 8];\na.push(9);\na.includes(9)', true, 'push añade al final e includes lo busca.'),
    b('"JavaScript".indexOf("J")', false, 'indexOf da la posición: 0, que es falsy. ¡Trampa!'),
    b('let s = 0;\nfor (let i = 0; i < 3; i++) s += i;\ns === 3', true, 'Suma 0 + 1 + 2 = 3.'),
    b('typeof null === "object"', true, 'Es un fallo histórico de JavaScript.'),
    b('NaN === NaN', false, 'NaN no es igual a nada. Usa Number.isNaN().'),
    b('const edad = 17;\nedad >= 18 ? "si" : ""', false, 'El ternario elige "" porque 17 < 18.'),
  ],
  // Nivel 3: funciones, métodos y referencias
  [
    b('const f = x => x * 2;\nf(4) === 8', true, 'Una función flecha sin llaves devuelve la expresión.'),
    b('const f = x => { x * 2 };\nf(4)', false, 'Con llaves hace falta return: da undefined.'),
    b('[1, 2, 3].map(n => n * n)[2] === 9', true, 'map transforma cada elemento: [1, 4, 9].'),
    b('[1, 2, 3].filter(n => n > 5).length', false, 'Ninguno pasa el filtro: length es 0.'),
    b('[1, 2, 3].reduce((t, n) => t + n, 0) === 6', true, 'reduce acumula todos los valores.'),
    b('[1, 2] === [1, 2]', false, 'Son dos arrays distintos: se comparan referencias.'),
    b('const a = [1];\nconst c = a;\nc.push(2);\na.length === 2', true, 'a y c apuntan al mismo array.'),
    b('const o = { n: 1 };\nconst p = { ...o };\np.n = 2;\no.n === 2', false, '... crea una copia: o.n sigue siendo 1.'),
    b('0.1 + 0.2 === 0.3', false, 'Los decimales dan 0.30000000000000004.'),
    b('function crear() {\n  let c = 0;\n  return () => ++c;\n}\nconst sig = crear();\nsig();\nsig() === 2', true, 'Es una clausura: la función recuerda c.'),
    b('[10, 1, 5].sort()[0] === 1', true, 'sort ordena como texto: [1, 10, 5].'),
    b('[10, 9].sort()[0] === 9', false, 'Como texto, "10" va antes que "9".'),
    b('const { a = 3 } = { a: undefined };\na === 3', true, 'El valor por defecto se usa si es undefined.'),
    b('Boolean("false")', true, 'Es un texto no vacío, así que es truthy.'),
  ],
];

if (typeof module !== 'undefined') module.exports = PREGUNTAS;
