const POPULATE_PALABRA = {
  path: 'palabra',
  populate: { path: 'categoria', select: 'clave nombre' },
};

function fichaPalabra(palabra) {
  return {
    termino: palabra.termino,
    definicion: palabra.definicion,
    dato: palabra.dato,
    categoria: palabra.categoria ? { clave: palabra.categoria.clave, nombre: palabra.categoria.nombre } : null,
  };
}

function partidaTerminada(partida) {
  return partida.ganada || partida.numIntentos >= 6;
}

function datosReto(reto) {
  return { _id: reto._id, numero: reto.numero, fecha: reto.fecha };
}

function datosPartida(partida, reto) {
  if (!partida) return null;
  const terminada = partidaTerminada(partida);
  return {
    intentos: partida.intentos,
    numIntentos: partida.numIntentos,
    ganada: partida.ganada,
    terminada,
    puntos: partida.puntos,
    esArchivo: partida.esArchivo,
    ficha: terminada ? fichaPalabra(reto.palabra) : null,
  };
}

module.exports = { POPULATE_PALABRA, fichaPalabra, partidaTerminada, datosReto, datosPartida };
