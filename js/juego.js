const NIVELES = [
  { vidas: 3, balas: 4, acierto: 0.55 },
  { vidas: 4, balas: 5, acierto: 0.7 },
  { vidas: 5, balas: 6, acierto: 0.85 },
];

const OBJETOS = {
  log: { icono: '🔍', nombre: 'console.log()', ayuda: 'Revela qué hay en el vaso' },
  shift: { icono: '🗑️', nombre: 'shift()', ayuda: 'Tira el vaso sin beberlo' },
  potencia: { icono: '🌶️', nombre: 'daño *= 2', ayuda: 'El próximo vaso quita 2' },
  break: { icono: '⛓️', nombre: 'break', ayuda: 'Don NaN pierde su turno' },
  cura: { icono: '💖', nombre: 'vida++', ayuda: 'Recuperas 1 vida' },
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
const decir = texto => { $('bocadillo').textContent = texto; };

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
    vidas: { jugador: cfg.vidas, nan: cfg.vidas },
    turno: 'jugador',
    mazo: [], cargador: [], objetos: [],
    dano: 1, saltarNan: false,
    aciertos: 0, decisiones: 0, fallos: new Set(),
  };
  mostrar('juego');
  document.body.classList.remove('dano');
  recargar();
  nuevoTurno('Bienvenido a mi barra, mortal. Tú primero~');
}

// Saca n preguntas, garantizando al menos una real y una de fogueo.
function recargar() {
  const p = partida;
  let balas;
  do {
    if (p.mazo.length < p.cfg.balas) p.mazo = barajar(PREGUNTAS[p.nivel]);
    balas = p.mazo.splice(0, p.cfg.balas);
  } while (balas.every(x => x.real) || balas.every(x => !x.real));
  p.cargador = balas;
  const nuevos = barajar(Object.keys(OBJETOS)).slice(0, 2);
  p.objetos = [...p.objetos, ...nuevos].slice(-4);
  p.reales = balas.filter(x => x.real).length;
  p.fogueos = balas.length - p.reales;
}

function pintarVidas() {
  const p = partida;
  const corazones = n => '♥'.repeat(n) + '♡'.repeat(p.cfg.vidas - n);
  $('vidaJugador').textContent = corazones(p.vidas.jugador);
  $('vidaNan').textContent = corazones(p.vidas.nan);
}

function pintar() {
  const p = partida;
  $('vasos').replaceChildren(...p.cargador.map((_, i) => {
    const vaso = document.createElement('span');
    vaso.className = i ? 'vaso' : 'vaso actual';
    return vaso;
  }));
  pintarVidas();
  // El recuento es el de la recarga: llevar la cuenta es parte del juego.
  $('recuento').textContent = `Ronda: ${p.reales} cargados · ${p.fogueos} de agua`;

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
  $('codigo').textContent = p.cargador[0].codigo;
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
  if (clave === 'cura') p.vidas.jugador = Math.min(p.cfg.vidas, p.vidas.jugador + 1);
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
    else p.fallos.add(bala);
  }

  const dano = bala.real ? p.dano : 0;
  p.dano = 1;
  p.vidas[objetivo] = Math.max(0, p.vidas[objetivo] - dano);

  const aQuien = objetivo === quien
    ? (quien === 'jugador' ? 'te lo bebes' : 'se lo bebe')
    : (quien === 'jugador' ? 'se lo sirves a Don NaN' : 'te lo sirve');
  const sujeto = quien === 'jugador' ? 'Tú' : 'Don NaN';
  decir(`${sujeto}: ${aQuien}... ${bala.real ? '💥 ¡CARGADO!' : '💧 Era agua.'}`);
  const vaso = document.querySelector('.vaso.actual');
  vaso.classList.add(objetivo === 'nan' ? 'a-nan' : 'a-mi');
  document.body.classList.remove('dano');
  if (dano && objetivo === 'nan') {
    reanimar($('anfitrion'), 'golpe');
    cara(p.vidas.nan ? 'dolor' : 'ko');
    sonar([300, 200, 120], 'sawtooth');
  } else if (dano) {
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

  $('explicacion').textContent = `${bala.real ? 'Truthy' : 'Falsy'}: ${bala.explicacion}`;
  $('explicacion').hidden = false;
  $('acciones').hidden = true;
  $('seguir').hidden = false;
  $('objetos').querySelectorAll('button').forEach(o => { o.disabled = true; });
  $('seguir').onclick = () => {
    if (!p.vidas.jugador || !p.vidas.nan) return terminar();
    if (!p.cargador.length) {
      recargar();
      aviso = `¡Otra ronda! ${aviso}`;
    }
    nuevoTurno(aviso);
  };
  pintarVidas();
}

function terminar() {
  const p = partida;
  const gana = p.vidas.jugador > 0;
  $('titulo').textContent = gana ? '¡HAS GANADO!' : 'undefined...';
  $('resumen').textContent = `Buenas decisiones: ${p.aciertos} de ${p.decisiones}.` +
    (p.fallos.size ? ' Repasa estos vasos:' : ' ¡Sin fallos!');
  $('repaso').replaceChildren(...[...p.fallos].flatMap(bala => {
    const pre = document.createElement('pre');
    pre.textContent = bala.codigo;
    const texto = document.createElement('p');
    texto.textContent = `${bala.real ? 'Truthy' : 'Falsy'}: ${bala.explicacion}`;
    return [pre, texto];
  }));
  cara(gana ? 'ko' : 'feliz', '#fin');
  sonar(gana ? [523, 659, 784, 1046] : [392, 330, 262, 196]);
  mostrar('fin');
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
