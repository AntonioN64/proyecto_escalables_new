const ZONA = 'America/Mexico_City';

function normalizarFecha(valor) {
  const d = new Date(valor);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function hoy() {
  const texto = new Date().toLocaleDateString('en-CA', { timeZone: ZONA });
  return normalizarFecha(texto);
}

function diaAnterior(fecha) {
  return new Date(fecha.getTime() - 24 * 60 * 60 * 1000);
}

module.exports = { normalizarFecha, hoy, diaAnterior };
