const NIVELES = [
  { balas: 4, acierto: 0.55 },
  { balas: 5, acierto: 0.65 },
  { balas: 5, acierto: 0.75 },
  { balas: 6, acierto: 0.85 },
];

const INICIO = 100;
// Con cada vaso que se bebe, el aguante máximo sube: mucho el de Don NaN, muy poco el tuyo.
const AGUANTE = { nan: { sube: 8, tope: 180 }, jugador: { sube: 2, tope: 120 } };
// "quita" si el vaso está cargado (truthy); "cura" si era agua (falsy).
const BEBIDAS = [
  { icono: '🍓', nombre: 'Batido suave', color: '#ff7aa8', quita: 20, cura: 10 },
  { icono: '🫧', nombre: 'Soda chispeante', color: '#4fd6ff', quita: 30, cura: 15 },
  { icono: '🌶️', nombre: 'Néctar picante', color: '#ff9b3d', quita: 45, cura: 20 },
];

const OBJETOS = {
  log: { icono: '🔍', nombre: 'console.log()', ayuda: 'Revela qué hay en el vaso' },
  shift: { icono: '🗑️', nombre: 'shift()', ayuda: 'Tira el vaso sin beberlo' },
  potencia: { icono: '⚡', nombre: 'daño *= 2', ayuda: 'El próximo vaso quita el doble' },
  break: { icono: '⛓️', nombre: 'break', ayuda: 'Don NaN pierde su turno' },
  cura: { icono: '☕', nombre: 'sobriedad += 25', ayuda: 'Te tomas un café' },
};

// --- Don NaN, sonido y voz ---
for (const hueco of document.querySelectorAll('[data-nan]')) {
  hueco.append($nanArte());
}
function $nanArte() {
  return document.getElementById('nanArte').content.cloneNode(true);
}
const cara = (expresion, donde = '#anfitrion') =>
  document.querySelector(`${donde} .nan`).setAttribute('data-cara', expresion);
let escribiendo;
function decir(texto) {
  clearInterval(escribiendo);
  const letras = [...texto];
  let n = 0;
  escribiendo = setInterval(() => {
    $('bocadillo').textContent = letras.slice(0, n += 2).join('');
    if (n >= letras.length) clearInterval(escribiendo);
  }, 25);
}

// --- Efectos ---
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

function efecto(clase, texto, x, y, estilo = {}) {
  const e = document.createElement('span');
  e.className = clase;
  e.textContent = texto;
  e.style.left = `${x}px`;
  e.style.top = `${y}px`;
  for (const [propiedad, valor] of Object.entries(estilo)) e.style.setProperty(propiedad, valor);
  e.onanimationend = () => e.remove();
  $('efectos').append(e);
}

function salpicar(x, y, color, cuantas = 26) {
  if (sinMovimiento) return;
  for (let i = 0; i < cuantas; i++) {
    const angulo = Math.random() * Math.PI * 2, fuerza = 50 + Math.random() * 130;
    efecto('gota', '', x, y, {
      '--color': color,
      '--dx': `${Math.cos(angulo) * fuerza}px`,
      '--dy': `${Math.sin(angulo) * fuerza}px`,
    });
  }
}

function confeti() {
  if (sinMovimiento) return;
  const colores = ['#ff3d94', '#22c7e8', '#ffd166', '#5dffb0', '#a45bff'];
  for (let i = 0; i < 90; i++) {
    efecto('confeti', '', Math.random() * innerWidth, -20, {
      '--color': colores[i % colores.length],
      '--espera': `${Math.random()}s`,
    });
  }
}

function cartel(texto) {
  $('cartel').textContent = texto;
  reanimar($('cartel'), 'sale');
}

if (!sinMovimiento) {
  for (let i = 0; i < 18; i++) {
    const burbuja = document.createElement('span');
    burbuja.style.cssText = `left:${Math.random() * 100}%;--t:${7 + Math.random() * 9}s;--e:-${Math.random() * 12}s;--s:${6 + Math.random() * 18}px`;
    document.getElementById('burbujas').append(burbuja);
  }
}

let audio, mudo = false;
function sonar(notas, tipo = 'square') {
  if (mudo) return;
  try {
    audio ||= new AudioContext();
    notas.forEach((hz, i) => {
      const osc = audio.createOscillator(), vol = audio.createGain();
      const t = audio.currentTime + i * 0.09;
      osc.type = tipo;
      osc.frequency.value = hz;
      vol.gain.setValueAtTime(0.07, t);
      vol.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(vol).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  } catch { /* sin audio disponible */ }
}

function reanimar(elemento, clase) {
  elemento.classList.remove(clase);
  void elemento.getBoundingClientRect(); // reinicia la animación
  elemento.classList.add(clase);
}

const $ = id => document.getElementById(id);
let partida;

// Colorea el código y marca la última línea, que es la que decide.
const PIEZAS = /(\/\/.*)|("[^"]*")|\b(let|const|function|return|if|else|for|while|do|switch|case|break|new)\b|\b(true|false|null|undefined|\d+(?:\.\d+)?)\b/g;
const CLASES = ['comentario', 'texto', 'clave', 'valor'];

function colorear(linea) {
  const trozos = [];
  let fin = 0;
  for (const pieza of linea.matchAll(PIEZAS)) {
    const span = document.createElement('span');
    span.className = CLASES[pieza.slice(1).findIndex(Boolean)];
    span.textContent = pieza[0];
    trozos.push(linea.slice(fin, pieza.index), span);
    fin = pieza.index + pieza[0].length;
  }
  return [...trozos, linea.slice(fin)];
}

function pintarCodigo(codigo) {
  const lineas = codigo.split('\n');
  const decide = document.createElement('span');
  decide.className = 'decide';
  decide.append(...colorear(lineas.pop()));
  $('codigo').replaceChildren(...lineas.flatMap(l => [...colorear(l), '\n']), decide);
}

const barajar = lista => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

function mostrar(id) {
  for (const s of document.querySelectorAll('.pantalla')) s.hidden = s.id !== id;
}

function empezar(nivel) {
  const cfg = NIVELES[nivel];
  partida = {
    nivel, cfg,
    sobriedad: { jugador: INICIO, nan: INICIO },
    maximo: { jugador: INICIO, nan: INICIO },
    turno: 'jugador',
    mazo: [], cargador: [], objetos: [], ronda: 0,
    dano: 1, saltarNan: false,
    aciertos: 0, decisiones: 0, fallos: new Map(),
  };
  mostrar('juego');
  document.body.classList.remove('dano');
  recargar();
  nuevoTurno('Bienvenido a mi barra, mortal. Tú primero~');
}

// Saca n preguntas, garantizando al menos una real y una de fogueo.
function recargar() {
  const p = partida;
  cartel(`RONDA ${++p.ronda}`);
  sonar([330, 440, 554]);
  let balas;
  do {
    if (p.mazo.length < p.cfg.balas) p.mazo = barajar(PREGUNTAS[p.nivel]);
    balas = p.mazo.splice(0, p.cfg.balas);
  } while (balas.every(x => x.real) || balas.every(x => !x.real));
  p.cargador = balas.map(x => ({ ...x, bebida: BEBIDAS[Math.floor(Math.random() * BEBIDAS.length)] }));
  const nuevos = barajar(Object.keys(OBJETOS)).slice(0, 2);
  p.objetos = [...p.objetos, ...nuevos].slice(-4);
  p.reales = balas.filter(x => x.real).length;
  p.fogueos = balas.length - p.reales;
}

const estado = valor =>
  valor > 66 ? '😎 Lúcido' : valor > 33 ? '🥴 Mareadillo' : valor > 0 ? '😵 Tambaleante' : '💤 Fuera de combate';

function sumar(quien, puntos) {
  const p = partida;
  p.sobriedad[quien] = Math.max(0, Math.min(p.maximo[quien], p.sobriedad[quien] + puntos));
}

function subirAguante() {
  const p = partida;
  for (const [quien, { sube, tope }] of Object.entries(AGUANTE)) {
    const extra = Math.min(sube, tope - p.maximo[quien]);
    p.maximo[quien] += extra;
    sumar(quien, extra);
  }
}

function pintarSobriedad() {
  const p = partida;
  for (const [quien, id] of [['jugador', 'Jugador'], ['nan', 'Nan']]) {
    const valor = p.sobriedad[quien];
    const medidor = $('medidor' + id);
    const ancho = `${(valor / p.maximo[quien]) * 100}%`;
    for (const relleno of medidor.children) relleno.style.width = ancho;
    medidor.dataset.estado = valor > 66 ? 'bien' : valor > 33 ? 'regular' : 'mal';
    medidor.setAttribute('aria-valuenow', valor);
    medidor.setAttribute('aria-valuemax', p.maximo[quien]);
    $('texto' + id).textContent = `${valor}/${p.maximo[quien]} · ${estado(valor)}`;
  }
  document.querySelector('.escena').classList.toggle('mareado', p.sobriedad.jugador <= 33);
}

function pintar() {
  const p = partida;
  $('vasos').replaceChildren(...p.cargador.map(({ bebida }, i) => {
    const vaso = document.createElement('span');
    vaso.className = i ? 'vaso' : 'vaso actual';
    vaso.style.setProperty('--liquido', bebida.color);
    vaso.title = bebida.nombre;
    return vaso;
  }));
  const { icono, nombre, quita, cura } = p.cargador[0].bebida;
  $('bebida').innerHTML = `${icono} <b>${nombre}</b> · cargado <b class="real">−${quita * p.dano}</b> · agua <b class="fogueo">+${cura}</b>`;
  pintarSobriedad();
  // El recuento es el de la recarga: llevar la cuenta es parte del juego.
  $('recuento').innerHTML = `En esta ronda<br><b class="real">💥 ${p.reales}</b> · <b class="fogueo">💧 ${p.fogueos}</b>`; // solo números

  $('objetos').replaceChildren(...p.objetos.map((clave, i) => {
    const boton = document.createElement('button');
    const { icono, nombre, ayuda } = OBJETOS[clave];
    boton.className = 'objeto';
    boton.innerHTML = `<i>${icono}</i><b>${nombre}</b>${ayuda}`; // solo texto propio
    boton.disabled = p.turno !== 'jugador' || !$('seguir').hidden;
    boton.onclick = () => usar(i);
    return boton;
  }));
}

function nuevoTurno(aviso) {
  const p = partida;
  $('explicacion').hidden = true;
  $('seguir').hidden = true;
  pintarCodigo(p.cargador[0].codigo);
  const miTurno = p.turno === 'jugador';
  $('acciones').hidden = !miTurno;
  decir(miTurno ? `${aviso} ¿Truthy o falsy?` : `${aviso} Mmm, déjame leer...`);
  cara('normal');
  pintar();
  if (!miTurno) {
    const actual = p;
    setTimeout(() => { if (partida === actual) turnoNan(); }, 2200);
  }
}

function usar(indice) {
  const p = partida;
  const clave = p.objetos.splice(indice, 1)[0];
  const bala = p.cargador[0];
  sonar([660, 880]);
  let aviso = OBJETOS[clave].ayuda + '.';
  if (clave === 'log') aviso = `console.log → ${bala.real ? 'truthy (CARGADO)' : 'falsy (agua)'}.`;
  if (clave === 'potencia') p.dano = 2;
  if (clave === 'break') p.saltarNan = true;
  if (clave === 'cura') sumar('jugador', 25);
  if (clave === 'shift') {
    p.cargador.shift();
    if (!p.cargador.length) recargar();
    nuevoTurno(`Has tirado un vaso ${bala.real ? 'cargado' : 'de agua'}.`);
    return;
  }
  decir(aviso);
  pintar();
}

function turnoNan() {
  const bala = partida.cargador[0];
  const acierta = Math.random() < partida.cfg.acierto;
  const creeReal = acierta ? bala.real : !bala.real;
  disparar(creeReal ? 'jugador' : 'nan');
}

function disparar(objetivo) {
  const p = partida;
  const quien = p.turno;
  const bala = p.cargador.shift();
  const rival = quien === 'jugador' ? 'nan' : 'jugador';

  if (quien === 'jugador') {
    p.decisiones++;
    // Acertar es disparar al rival con una real, o a ti con un fogueo.
    if ((objetivo === rival) === bala.real) p.aciertos++;
    else p.fallos.set(bala.codigo, bala);
  }

  $('acciones').hidden = true;
  $('objetos').querySelectorAll('button').forEach(o => { o.disabled = true; });
  const vaso = document.querySelector('.vaso.actual');
  vaso.classList.add(objetivo === 'nan' ? 'a-nan' : 'a-mi');
  sonar([220, 280, 350, 440], 'triangle');
  setTimeout(() => { if (partida === p) impactar(quien, rival, objetivo, bala); }, 650);
}

function impactar(quien, rival, objetivo, bala) {
  const p = partida;
  const puntos = bala.real ? -bala.bebida.quita * p.dano : bala.bebida.cura;
  p.dano = 1;
  subirAguante();
  sumar(objetivo, puntos);

  const aQuien = objetivo === quien
    ? (quien === 'jugador' ? 'te lo bebes' : 'se lo bebe')
    : (quien === 'jugador' ? 'se lo sirves a Don NaN' : 'te lo sirve');
  const sujeto = quien === 'jugador' ? 'Tú' : 'Don NaN';
  decir(`${sujeto}: ${aQuien}... ${bala.real ? `💥 ¡CARGADO! ${puntos}` : `💧 Era agua. +${puntos}`}`);
  document.body.classList.remove('dano');
  const caja = objetivo === 'nan' ? $('anfitrion').getBoundingClientRect() : $('comanda').getBoundingClientRect();
  const x = caja.left + caja.width / 2, y = caja.top + caja.height / 2;
  salpicar(x, y, bala.real ? bala.bebida.color : '#7fe7ff', bala.real ? 34 : 12);
  efecto(bala.real ? 'numero real' : 'numero fogueo', puntos > 0 ? `+${puntos}` : `${puntos}`, x, y);
  if (bala.real && objetivo === 'nan') {
    reanimar($('anfitrion'), 'golpe');
    cara(p.sobriedad.nan ? 'dolor' : 'ko');
    sonar([300, 200, 120], 'sawtooth');
  } else if (bala.real) {
    reanimar(document.body, 'dano');
    cara('feliz');
    sonar([160, 110, 80], 'sawtooth');
  } else {
    cara('normal');
    sonar([520, 780], 'sine');
  }

  // Fogueo contra uno mismo: se repite turno.
  if (!(objetivo === quien && !bala.real)) p.turno = rival;
  let aviso = p.turno === 'jugador' ? 'Tu turno.' : 'Turno de Don NaN.';
  if (p.turno === 'nan' && p.saltarNan) {
    p.turno = 'jugador';
    p.saltarNan = false;
    aviso = 'break: Don NaN pierde su turno.';
  }

  const bien = (objetivo === rival) === bala.real;
  const veredicto = document.createElement('b');
  veredicto.textContent = `${quien === 'nan' ? '🤖 Jugada de Don NaN' : bien ? '✅ ¡Bien pensado!' : '❌ Esta vez no...'} Era ${bala.real ? 'CARGADO 💥 (truthy)' : 'AGUA 💧 (falsy)'}`;
  $('explicacion').className = quien === 'nan' ? '' : bien ? 'bien' : 'mal';
  $('explicacion').replaceChildren(veredicto, bala.explicacion);
  $('explicacion').hidden = false;
  $('seguir').hidden = false;
  $('seguir').onclick = () => {
    if (!p.sobriedad.jugador || !p.sobriedad.nan) return terminar();
    if (!p.cargador.length) {
      recargar();
      aviso = `¡Otra ronda! ${aviso}`;
    }
    nuevoTurno(aviso);
  };
  pintarSobriedad();
}

function terminar() {
  const p = partida;
  const gana = p.sobriedad.jugador > 0;
  $('titulo').textContent = gana ? '¡HAS GANADO!' : 'undefined...';
  $('resumen').textContent = `Buenas decisiones: ${p.aciertos} de ${p.decisiones}.` +
    (p.fallos.size ? ' Repasa estos vasos:' : ' ¡Sin fallos!');
  $('repaso').replaceChildren(...[...p.fallos.values()].flatMap(bala => {
    const pre = document.createElement('pre');
    pre.textContent = bala.codigo;
    const texto = document.createElement('p');
    texto.textContent = `${bala.real ? 'Truthy' : 'Falsy'}: ${bala.explicacion}`;
    return [pre, texto];
  }));
  cara(gana ? 'ko' : 'feliz', '#fin');
  sonar(gana ? [523, 659, 784, 1046] : [392, 330, 262, 196]);
  mostrar('fin');
  if (gana) confeti();
}

for (const boton of document.querySelectorAll('[data-nivel]')) {
  boton.onclick = () => empezar(Number(boton.dataset.nivel));
}
$('aNan').onclick = () => disparar('nan');
$('aMi').onclick = () => disparar('jugador');
function irAlMenu() {
  partida = null; // cancela el turno pendiente de Don NaN
  document.body.classList.remove('dano');
  for (const id of ['menuPrincipal', 'menuNiveles', 'menuAyuda']) $(id).hidden = id !== 'menuPrincipal';
  mostrar('menu');
}
$('volver').onclick = irAlMenu;
$('salir').onclick = irAlMenu;
for (const boton of document.querySelectorAll('[data-ver]')) {
  boton.onclick = () => {
    sonar([440]);
    for (const id of ['menuPrincipal', 'menuNiveles', 'menuAyuda']) $(id).hidden = id !== boton.dataset.ver;
  };
}
$('sonido').onclick = () => {
  mudo = !mudo;
  $('sonido').textContent = mudo ? '🔇' : '🔊';
};
