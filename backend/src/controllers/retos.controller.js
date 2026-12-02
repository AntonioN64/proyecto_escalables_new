const Reto = require('../models/Reto');
const Partida = require('../models/Partida');
const Palabra = require('../models/Palabra');
const ErrorApi = require('../utils/ErrorApi');
const leerPaginacion = require('../utils/paginacion');
const { hoy, normalizarFecha } = require('../utils/fechas');
const { POPULATE_PALABRA, fichaPalabra, partidaTerminada, datosReto, datosPartida } = require('../utils/respuestas');

async function retoDeHoy(req, res) {
  const reto = await Reto.findOne({ fecha: hoy() }).populate(POPULATE_PALABRA);
  if (!reto) {
    throw new ErrorApi(404, 'SIN_RETO', 'Todavía no hay reto para hoy. Vuelve más tarde.');
  }

  let partida = null;
  if (req.usuario) {
    partida = await Partida.findOne({ usuario: req.usuario._id, reto: reto._id });
  }

  res.json({ reto: datosReto(reto), partida: datosPartida(partida, reto) });
}

async function archivo(req, res) {
  const { pagina, limite, saltar } = leerPaginacion(req.query);

  const filtro = { fecha: { $lt: hoy() } };
  const total = await Reto.countDocuments(filtro);
  const retos = await Reto.find(filtro).sort({ fecha: -1 }).skip(saltar).limit(limite);

  const partidas = await Partida.find({
    usuario: req.usuario._id,
    reto: { $in: retos.map((r) => r._id) },
  });

  const resultado = retos.map((reto) => {
    const partida = partidas.find((p) => String(p.reto) === String(reto._id));
    let estado = 'sin-jugar';
    if (partida) {
      if (partida.ganada) estado = 'ganada';
      else if (partidaTerminada(partida)) estado = 'perdida';
      else estado = 'en-curso';
    }
    return { ...datosReto(reto), estado };
  });

  res.json({ retos: resultado, pagina, limite, total, paginas: Math.ceil(total / limite) });
}

async function retoPorId(req, res) {
  const reto = await Reto.findById(req.params.id).populate(POPULATE_PALABRA);
  const esAdmin = req.usuario.rol === 'admin';

  if (!reto || (!esAdmin && reto.fecha > hoy())) {
    throw new ErrorApi(404, 'NO_ENCONTRADO', 'El reto no existe.');
  }

  const partida = await Partida.findOne({ usuario: req.usuario._id, reto: reto._id });
  const respuesta = { reto: datosReto(reto), partida: datosPartida(partida, reto) };
  if (esAdmin) {
    respuesta.reto.palabra = { _id: reto.palabra._id, ...fichaPalabra(reto.palabra) };
  }
  res.json(respuesta);
}

function validarFecha(fecha) {
  if (!fecha || isNaN(new Date(fecha).getTime())) {
    throw new ErrorApi(400, 'VALIDACION', 'La fecha no es válida. Usa el formato AAAA-MM-DD.');
  }
}

async function buscarPalabraActiva(id) {
  const palabra = await Palabra.findById(id);
  if (!palabra) throw new ErrorApi(400, 'VALIDACION', 'La palabra no existe.');
  if (!palabra.activa) throw new ErrorApi(400, 'VALIDACION', 'La palabra está desactivada.');
  return palabra;
}

async function listar(req, res) {
  const { pagina, limite, saltar } = leerPaginacion(req.query);

  const filtro = {};
  if (req.query.desde || req.query.hasta) {
    filtro.fecha = {};
    if (req.query.desde) {
      validarFecha(req.query.desde);
      filtro.fecha.$gte = normalizarFecha(req.query.desde);
    }
    if (req.query.hasta) {
      validarFecha(req.query.hasta);
      filtro.fecha.$lte = normalizarFecha(req.query.hasta);
    }
  }

  const total = await Reto.countDocuments(filtro);
  const retos = await Reto.find(filtro)
    .sort({ fecha: -1 })
    .skip(saltar)
    .limit(limite)
    .populate('palabra', 'termino');

  res.json({ retos, pagina, limite, total, paginas: Math.ceil(total / limite) });
}

async function crear(req, res) {
  const { fecha } = req.body || {};
  validarFecha(fecha);

  if (await Reto.exists({ fecha: normalizarFecha(fecha) })) {
    throw new ErrorApi(409, 'DUPLICADO', 'Ya hay un reto programado para esa fecha.');
  }

  const palabra = await buscarPalabraActiva(req.body.palabra);

  const ultimo = await Reto.findOne().sort({ numero: -1 });
  const numero = ultimo ? ultimo.numero + 1 : 1;

  const reto = await Reto.create({ numero, fecha, palabra: palabra._id });

  palabra.vecesUsada = palabra.vecesUsada + 1;
  palabra.ultimoUso = reto.fecha;
  await palabra.save();

  res.status(201).json({ reto });
}

async function actualizar(req, res) {
  const reto = await Reto.findById(req.params.id);
  if (!reto) throw new ErrorApi(404, 'NO_ENCONTRADO', 'El reto no existe.');

  if (await Partida.exists({ reto: reto._id })) {
    throw new ErrorApi(409, 'EN_USO', 'No se puede editar: alguien ya jugó este reto.');
  }

  const { fecha, palabra } = req.body || {};

  if (fecha !== undefined) {
    validarFecha(fecha);
    const otro = await Reto.findOne({ fecha: normalizarFecha(fecha), _id: { $ne: reto._id } });
    if (otro) throw new ErrorApi(409, 'DUPLICADO', 'Ya hay un reto programado para esa fecha.');
    reto.fecha = fecha;
  }

  if (palabra !== undefined && String(palabra) !== String(reto.palabra)) {
    const nueva = await buscarPalabraActiva(palabra);
    await Palabra.updateOne({ _id: reto.palabra }, { $inc: { vecesUsada: -1 } });
    nueva.vecesUsada = nueva.vecesUsada + 1;
    nueva.ultimoUso = reto.fecha;
    await nueva.save();
    reto.palabra = nueva._id;
  }

  await reto.save();
  res.json({ reto });
}

async function eliminar(req, res) {
  const reto = await Reto.findById(req.params.id);
  if (!reto) throw new ErrorApi(404, 'NO_ENCONTRADO', 'El reto no existe.');

  if (await Partida.exists({ reto: reto._id })) {
    throw new ErrorApi(409, 'EN_USO', 'No se puede borrar: alguien ya jugó este reto.');
  }

  await Palabra.updateOne({ _id: reto.palabra }, { $inc: { vecesUsada: -1 } });
  await reto.deleteOne();
  res.json({ mensaje: 'Reto eliminado.' });
}

module.exports = { retoDeHoy, archivo, retoPorId, listar, crear, actualizar, eliminar };
