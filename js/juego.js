const NIVELES = [
  { vidas: 3, balas: 4, acierto: 0.55 },
  { vidas: 4, balas: 5, acierto: 0.7 },
  { vidas: 5, balas: 6, acierto: 0.85 },
];

const OBJETOS = {
  log: { nombre: 'console.log()', ayuda: 'Revela si la bala es real' },
  shift: { nombre: 'shift()', ayuda: 'Expulsa la bala sin disparar' },
  potencia: { nombre: 'daño *= 2', ayuda: 'El próximo disparo quita 2 vidas' },
  break: { nombre: 'break', ayuda: 'Nula pierde su próximo turno' },
  cura: { nombre: 'vida++', ayuda: 'Recuperas 1 vida' },
};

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
    vidas: { jugador: cfg.vidas, nula: cfg.vidas },
    turno: 'jugador',
    mazo: [], cargador: [], objetos: [],
    dano: 1, saltarNula: false,
    aciertos: 0, decisiones: 0, fallos: new Set(),
  };
  mostrar('juego');
  recargar();
  nuevoTurno('Empiezas tú.');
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

function pintar() {
  const p = partida;
  const corazones = n => '♥'.repeat(n) + '♡'.repeat(p.cfg.vidas - n);
  $('vidaJugador').textContent = corazones(p.vidas.jugador);
  $('vidaNula').textContent = corazones(p.vidas.nula);
  // El recuento es el de la recarga: llevar la cuenta es parte del juego.
  $('recuento').textContent = `Reales: ${p.reales} · Fogueo: ${p.fogueos} — quedan ${p.cargador.length}`;

  $('objetos').replaceChildren(...p.objetos.map((clave, i) => {
    const boton = document.createElement('button');
    boton.textContent = OBJETOS[clave].nombre;
    boton.title = OBJETOS[clave].ayuda;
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
  $('mensaje').textContent = `${aviso} ${miTurno ? '¿Truthy o falsy? Elige.' : 'Nula está leyendo el código...'}`;
  pintar();
  if (!miTurno) {
    const actual = p;
    setTimeout(() => { if (partida === actual) turnoNula(); }, 2200);
  }
}

function usar(indice) {
  const p = partida;
  const clave = p.objetos.splice(indice, 1)[0];
  const bala = p.cargador[0];
  let aviso = OBJETOS[clave].ayuda + '.';
  if (clave === 'log') aviso = `console.log → ${bala.real ? 'truthy (REAL)' : 'falsy (fogueo)'}.`;
  if (clave === 'potencia') p.dano = 2;
  if (clave === 'break') p.saltarNula = true;
  if (clave === 'cura') p.vidas.jugador = Math.min(p.cfg.vidas, p.vidas.jugador + 1);
  if (clave === 'shift') {
    p.cargador.shift();
    if (!p.cargador.length) recargar();
    nuevoTurno(`Has expulsado una bala ${bala.real ? 'real' : 'de fogueo'}.`);
    return;
  }
  $('mensaje').textContent = aviso;
  pintar();
}

function turnoNula() {
  const bala = partida.cargador[0];
  const acierta = Math.random() < partida.cfg.acierto;
  const creeReal = acierta ? bala.real : !bala.real;
  disparar(creeReal ? 'jugador' : 'nula');
}

function disparar(objetivo) {
  const p = partida;
  const quien = p.turno;
  const bala = p.cargador.shift();
  const rival = quien === 'jugador' ? 'nula' : 'jugador';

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
    ? (quien === 'jugador' ? 'te disparas' : 'se dispara')
    : (quien === 'jugador' ? 'disparas a Nula' : 'te dispara');
  const sujeto = quien === 'jugador' ? 'Tú' : 'Nula';
  $('mensaje').textContent = `${sujeto}: ${aQuien}... ${bala.real ? '💥 ¡BANG! Bala real.' : '💨 Click. Fogueo.'}`;

  if (dano) {
    const victima = objetivo === 'nula' ? $('nula') : document.body;
    const clase = objetivo === 'nula' ? 'golpe' : 'dano';
    victima.classList.remove(clase);
    void victima.getBoundingClientRect(); // reinicia la animación
    victima.classList.add(clase);
  }

  // Fogueo contra uno mismo: se repite turno.
  if (!(objetivo === quien && !bala.real)) p.turno = rival;
  let aviso = p.turno === 'jugador' ? 'Tu turno.' : 'Turno de Nula.';
  if (p.turno === 'nula' && p.saltarNula) {
    p.turno = 'jugador';
    p.saltarNula = false;
    aviso = 'break: Nula pierde su turno.';
  }

  $('explicacion').textContent = `${bala.real ? 'Truthy' : 'Falsy'}: ${bala.explicacion}`;
  $('explicacion').hidden = false;
  $('acciones').hidden = true;
  $('seguir').hidden = false;
  $('seguir').onclick = () => {
    if (!p.vidas.jugador || !p.vidas.nula) return terminar();
    if (!p.cargador.length) {
      recargar();
      aviso = `¡Recarga! ${aviso}`;
    }
    nuevoTurno(aviso);
  };
  pintar();
}

function terminar() {
  const p = partida;
  const gana = p.vidas.jugador > 0;
  $('titulo').textContent = gana ? '¡Has ganado a Nula! 🎉' : 'Nula te ha dejado undefined 💀';
  $('resumen').textContent = `Buenas decisiones: ${p.aciertos} de ${p.decisiones}.` +
    (p.fallos.size ? ' Repasa estas balas:' : ' ¡Sin fallos!');
  $('repaso').replaceChildren(...[...p.fallos].flatMap(bala => {
    const pre = document.createElement('pre');
    pre.textContent = bala.codigo;
    const texto = document.createElement('p');
    texto.textContent = `${bala.real ? 'Truthy' : 'Falsy'}: ${bala.explicacion}`;
    return [pre, texto];
  }));
  mostrar('fin');
}

for (const boton of document.querySelectorAll('[data-nivel]')) {
  boton.onclick = () => empezar(Number(boton.dataset.nivel));
}
$('aNula').onclick = () => disparar('nula');
$('aMi').onclick = () => disparar('jugador');
$('volver').onclick = () => mostrar('menu');
