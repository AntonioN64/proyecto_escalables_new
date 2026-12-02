const { diaAnterior } = require('../utils/fechas');

function actualizarRacha(usuario, ganada, fechaReto) {
  if (ganada) {
    const ayer = diaAnterior(fechaReto).getTime();
    const ultima = usuario.ultimaFechaJugada ? usuario.ultimaFechaJugada.getTime() : null;

    if (ultima === ayer) {
      usuario.rachaActual = usuario.rachaActual + 1;
    } else {
      usuario.rachaActual = 1;
    }
  } else {
    usuario.rachaActual = 0;
  }

  usuario.rachaMaxima = Math.max(usuario.rachaMaxima, usuario.rachaActual);
  usuario.ultimaFechaJugada = fechaReto;
}

module.exports = { actualizarRacha };
