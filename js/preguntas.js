// Cada bala: codigo (la última expresión decide), real (¿es truthy?) y explicación.
// Para añadir preguntas, escríbelas aquí y ejecuta: node test/preguntas.test.js
const b = (codigo, real, explicacion) => ({ codigo, real, explicacion });
// Los niveles siguen el temario de clase (Prácticas 1 a 6).
// prompt() y los campos de texto se simulan con variables: siempre dan texto.

const PREGUNTAS = [
  // Nivel 1 · Prácticas 1: variables, constantes, operadores, parseInt
  [
    b('let edad = 17;\nedad > 0', true, '17 es mayor que 0.'),
    b('let nombre = "";\nnombre', false, 'Una cadena vacía es falsy.'),
    b('const PI = 3.1416;\nPI', true, 'Cualquier número distinto de 0 es truthy.'),
    b('let resto = 10 % 5;\nresto', false, '10 entre 5 es exacto: el resto es 0.'),
    b('let resto = 10 % 3;\nresto', true, '10 entre 3 da resto 1.'),
    b('let x = 7 ** 2;\nx == 49', true, '** es la potencia: 7 al cuadrado es 49.'),
    b('let x = 2 ** 3;\nx == 6', false, '2 ** 3 es 2·2·2 = 8, no 6.'),
    b('let n = 5;\nn++;\nn == 6', true, 'n++ suma 1.'),
    b('let n = 10;\nn++;\nn += 2;\nn == 12', false, '10 + 1 + 2 = 13.'),
    b('let a = "5"; // leído con prompt\nlet c = a + 3;\nc == 8', false, 'Con un texto, + concatena: da "53".'),
    b('let a = parseInt("5");\nlet c = a + 3;\nc == 8', true, 'parseInt convierte a número: 5 + 3.'),
    b('let r = parseInt("7.9");\nr == 7', true, 'parseInt se queda con la parte entera.'),
    b('let r = parseFloat("2.5") * 2;\nr == 5', true, 'parseFloat admite decimales: 2.5 × 2.'),
    b('let saludo = "Hola " + "Ana";\nsaludo == "HolaAna"', false, 'Hay un espacio dentro de "Hola ".'),
    b('let suma = 4 + 6;\nlet producto = 4 * 6;\nproducto > suma', true, '24 es mayor que 10.'),
  ],
  // Nivel 2 · Práctica 2: condicionales, comparación, lógicos y switch
  [
    b('let media = (4 + 5 + 3) / 3;\nmedia >= 5', false, 'La media es 4: suspenso.'),
    b('let clave1 = "abc";\nlet clave2 = "ABC";\nclave1 == clave2', false, 'Mayúsculas y minúsculas son distintas.'),
    b('let num = 45;\nnum >= 10 && num <= 99', true, 'Tiene dos dígitos: cumple las dos condiciones.'),
    b('let dia = 25, mes = 11;\ndia == 25 && mes == 12', false, '&& exige las dos, y el mes no es 12.'),
    b('let letra = "e";\nletra == "a" || letra == "e"', true, '|| solo necesita que se cumpla una.'),
    b('let n = 0;\nn != 0', false, 'n es 0, así que no es distinto de 0.'),
    b('let a = 3, b = 9, c = 6;\nb > a && b > c', true, '9 es el mayor de los tres.'),
    b('let nota = 5;\nlet msg = "";\nif (nota > 5) {\n  msg = "Aprobado";\n}\nmsg', false, '5 no es mayor que 5 (haría falta >=): msg sigue vacío.'),
    b('let nota = 8;\nlet msg = "";\nif (nota >= 9) {\n  msg = "Sobresaliente";\n} else if (nota >= 5) {\n  msg = "Aprobado";\n}\nmsg == "Aprobado"', true, 'No llega a 9, pero sí a 5.'),
    b('let dia = 2;\nlet nombre = "";\nswitch (dia) {\n  case 1: nombre = "Lunes"; break;\n  case 2: nombre = "Martes"; break;\n}\nnombre == "Martes"', true, 'Entra en case 2.'),
    b('let palabra = "coche";\nlet ingles = "";\nswitch (palabra) {\n  case "casa": ingles = "house"; break;\n  case "perro": ingles = "dog"; break;\n}\ningles', false, 'No hay case "coche" ni default: sigue vacío.'),
    b('let d = 1;\nlet t = "";\nswitch (d) {\n  case 1: t = "Lunes";\n  case 2: t = "Martes"; break;\n}\nt == "Lunes"', false, 'Sin break sigue en case 2: t acaba en "Martes".'),
    b('let x = 5;\nx = 0;\nx', false, 'Un solo = guarda un valor: x pasa a ser 0.'),
    b('let edad = 18;\nedad >= 18', true, '>= incluye el igual.'),
  ],
  // Nivel 3 · Prácticas 3 y 4: while, do-while, for y funciones
  [
    b('let i = 1;\nwhile (i <= 5) {\n  i++;\n}\ni == 6', true, 'Sale cuando i vale 6.'),
    b('let i = 0, s = 0;\nwhile (i < 3) {\n  i++;\n  s += i;\n}\ns == 3', false, 'Suma 1 + 2 + 3 = 6.'),
    b('let v = 0;\ndo {\n  v++;\n} while (v > 10);\nv', true, 'do-while se ejecuta al menos una vez: v es 1.'),
    b('let v = 0;\nwhile (v > 10) {\n  v++;\n}\nv', false, 'while comprueba antes: no entra y v sigue en 0.'),
    b('let c = 0;\nfor (let i = 0; i < 5; i++) {\n  c++;\n}\nc == 5', true, 'i vale 0, 1, 2, 3 y 4: cinco vueltas.'),
    b('let m = 0;\nfor (let i = 8; i <= 40; i += 8) {\n  m++;\n}\nm == 4', false, '8, 16, 24, 32 y 40: son 5 múltiplos.'),
    b('let pares = 0;\nfor (let i = 1; i <= 6; i++) {\n  if (i % 2 == 0) pares += i;\n}\npares == 12', true, '2 + 4 + 6 = 12.'),
    b('function sumar(a, b) {\n  return a + b;\n}\nsumar(4, 7) == 11', true, 'return devuelve la suma.'),
    b('function sumar(a, b) {\n  let r = a + b;\n}\nsumar(4, 7)', false, 'Sin return devuelve undefined.'),
    b('function doble(n) {\n  return n * 2;\n}\ndoble(0)', false, '0 × 2 = 0, que es falsy.'),
    b('function mayor(a, b, c) {\n  if (a > b && a > c) return a;\n  if (b > c) return b;\n  return c;\n}\nmayor(2, 9, 5) == 9', true, 'Devuelve el mayor de los tres.'),
    b('function perimetro(lado) {\n  return lado * 4;\n}\nperimetro(3) == 9', false, 'El perímetro es 3 × 4 = 12.'),
    b('let veces = 0;\nfunction saludar() {\n  veces++;\n}\nveces', false, 'La función se define, pero nadie la llama.'),
    b('function promedio(a, b, c) {\n  return (a + b + c) / 3;\n}\npromedio(6, 7, 8) == 7', true, '21 / 3 = 7.'),
  ],
  // Nivel 4 · Prácticas 5 y 6: arrays y formularios
  [
    b('let vector = new Array(10);\nvector.length == 10', true, 'new Array(10) crea 10 posiciones.'),
    b('let vector = new Array(3);\nvector[0]', false, 'Aún no se ha guardado nada: es undefined.'),
    b('let v = [10, 20, 30];\nv[v.length - 1] == 30', true, 'El último está en length - 1.'),
    b('let v = [10, 20, 30];\nv[3]', false, 'Los índices van del 0 al 2: v[3] no existe.'),
    b('let v = [40, 10, 60];\nlet s = 0;\nfor (let i = 0; i < v.length; i++) {\n  if (v[i] > 36) s += v[i];\n}\ns == 100', true, 'Solo suma 40 y 60.'),
    b('let v = [4, 9, 2];\nlet max = v[0];\nfor (let i = 1; i < v.length; i++) {\n  if (v[i] > max) max = v[i];\n}\nmax == 4', false, 'El máximo acaba siendo 9.'),
    b('let v = [1, 2, 3];\nlet r = "";\nfor (let i = v.length - 1; i >= 0; i--) {\n  r += v[i];\n}\nr == "321"', true, 'Recorre al revés y concatena.'),
    b('let n = Math.floor(3.9);\nn == 4', false, 'Math.floor redondea hacia abajo: 3.'),
    b('let n = Math.floor(Math.random() * 101);\nn <= 100', true, 'Sale un entero entre 0 y 100.'),
    b('let n = Math.floor(Math.random());\nn', false, 'Math.random() es menor que 1: floor da siempre 0.'),
    b('let campo = { value: "" }; // input vacío\ncampo.value', false, 'Un campo vacío devuelve "".'),
    b('let campo = { value: "0" }; // input de texto\ncampo.value', true, 'Llega como texto "0", que no está vacío.'),
    b('let a = "10", c = "5"; // .value\nlet suma = a + c;\nsuma == 15', false, '.value es texto: "10" + "5" da "105".'),
    b('let a = "10", c = "5"; // .value\nlet suma = parseInt(a) + parseInt(c);\nsuma == 15', true, 'Con parseInt sí suma números.'),
    b('let clave = "abc"; // password\nclave.length < 5', true, 'Tiene 3 caracteres: es demasiado corta.'),
    b('let c1 = "gato", c2 = "gato";\nc1 != c2', false, 'Las dos claves son iguales.'),
  ],
];

if (typeof module !== 'undefined') module.exports = PREGUNTAS;
