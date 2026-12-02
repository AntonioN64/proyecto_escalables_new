function formatoValido(intento) {
  return /^[A-ZÑ]{5}$/.test(intento);
}

function calcularResultado(intento, respuesta) {
  const resultado = ['ausente', 'ausente', 'ausente', 'ausente', 'ausente'];
  const disponibles = {};

  for (let i = 0; i < 5; i++) {
    if (intento[i] === respuesta[i]) {
      resultado[i] = 'correcta';
    } else {
      disponibles[respuesta[i]] = (disponibles[respuesta[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < 5; i++) {
    if (resultado[i] === 'correcta') continue;
    if (disponibles[intento[i]] > 0) {
      resultado[i] = 'presente';
      disponibles[intento[i]]--;
    }
  }

  return resultado;
}

function calcularPuntos(ganada, numIntentos) {
  if (!ganada) return 0;
  const tabla = { 1: 60, 2: 50, 3: 40, 4: 30, 5: 20, 6: 10 };
  return tabla[numIntentos] || 0;
}

module.exports = { formatoValido, calcularResultado, calcularPuntos };
