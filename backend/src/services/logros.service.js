const Logro = require('../models/Logro');
const Partida = require('../models/Partida');
const Propuesta = require('../models/Propuesta');

async function contarCategoriasGanadas(usuarioId) {
  const partidas = await Partida.find({ usuario: usuarioId, ganada: true }).populate({
    path: 'reto',
    populate: { path: 'palabra', select: 'categoria' },
  });

  const categorias = new Set();
  for (const p of partidas) {
    if (p.reto && p.reto.palabra) {
      categorias.add(String(p.reto.palabra.categoria));
    }
  }
  return categorias.size;
}

async function evaluarLogros(usuario, partida) {
  const logros = await Logro.find();
  const yaTiene = usuario.logros.map((l) => String(l.logro));
  const nuevos = [];

  let categoriasGanadas = null;
  let propuestasAprobadas = null;

  for (const logro of logros) {
    if (yaTiene.includes(String(logro._id))) continue;

    let cumple = false;

    if (logro.tipo === 'racha') {
      cumple = usuario.rachaActual >= logro.meta;
    } else if (logro.tipo === 'intentos') {
      cumple = partida && partida.ganada && partida.numIntentos <= logro.meta;
    } else if (logro.tipo === 'categorias') {
      if (categoriasGanadas === null) categoriasGanadas = await contarCategoriasGanadas(usuario._id);
      cumple = categoriasGanadas >= logro.meta;
    } else if (logro.tipo === 'propuestas') {
      if (propuestasAprobadas === null) {
        propuestasAprobadas = await Propuesta.countDocuments({ usuario: usuario._id, estado: 'aprobada' });
      }
      cumple = propuestasAprobadas >= logro.meta;
    }

    if (cumple) {
      usuario.logros.push({ logro: logro._id, fecha: new Date() });
      nuevos.push({ clave: logro.clave, nombre: logro.nombre, descripcion: logro.descripcion });
    }
  }

  return nuevos;
}

module.exports = { evaluarLogros };
