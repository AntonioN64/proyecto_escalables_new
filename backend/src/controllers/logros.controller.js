const Logro = require('../models/Logro');
const Usuario = require('../models/Usuario');
const ErrorApi = require('../utils/ErrorApi');

async function listar(req, res) {
  const logros = await Logro.find().sort({ tipo: 1, meta: 1 });
  res.json({ logros });
}

async function obtener(req, res) {
  const logro = await Logro.findById(req.params.id);
  if (!logro) throw new ErrorApi(404, 'NO_ENCONTRADO', 'El logro no existe.');
  res.json({ logro });
}

async function crear(req, res) {
  const { clave, nombre, descripcion, tipo, meta } = req.body || {};
  const logro = await Logro.create({ clave, nombre, descripcion, tipo, meta });
  res.status(201).json({ logro });
}

async function actualizar(req, res) {
  const logro = await Logro.findById(req.params.id);
  if (!logro) throw new ErrorApi(404, 'NO_ENCONTRADO', 'El logro no existe.');

  const { clave, nombre, descripcion, tipo, meta } = req.body || {};
  if (clave !== undefined) logro.clave = clave;
  if (nombre !== undefined) logro.nombre = nombre;
  if (descripcion !== undefined) logro.descripcion = descripcion;
  if (tipo !== undefined) logro.tipo = tipo;
  if (meta !== undefined) logro.meta = meta;

  await logro.save();
  res.json({ logro });
}

async function eliminar(req, res) {
  const logro = await Logro.findById(req.params.id);
  if (!logro) throw new ErrorApi(404, 'NO_ENCONTRADO', 'El logro no existe.');

  await Usuario.updateMany({}, { $pull: { logros: { logro: logro._id } } });
  await logro.deleteOne();
  res.json({ mensaje: 'Logro eliminado.' });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
