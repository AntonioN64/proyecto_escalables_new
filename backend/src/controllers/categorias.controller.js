const Categoria = require('../models/Categoria');
const Palabra = require('../models/Palabra');
const ErrorApi = require('../utils/ErrorApi');

async function listar(req, res) {
  const filtro = {};
  if (req.query.activas === 'true') filtro.activa = true;

  const categorias = await Categoria.find(filtro).sort({ nombre: 1 });
  res.json({ categorias });
}

async function obtener(req, res) {
  const categoria = await Categoria.findById(req.params.id);
  if (!categoria) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La categoría no existe.');
  res.json({ categoria });
}

async function crear(req, res) {
  const { clave, nombre, descripcion, activa } = req.body || {};
  const categoria = await Categoria.create({ clave, nombre, descripcion, activa });
  res.status(201).json({ categoria });
}

async function actualizar(req, res) {
  const categoria = await Categoria.findById(req.params.id);
  if (!categoria) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La categoría no existe.');

  const { clave, nombre, descripcion, activa } = req.body || {};
  if (clave !== undefined) categoria.clave = clave;
  if (nombre !== undefined) categoria.nombre = nombre;
  if (descripcion !== undefined) categoria.descripcion = descripcion;
  if (activa !== undefined) categoria.activa = activa;

  await categoria.save();
  res.json({ categoria });
}

async function eliminar(req, res) {
  const categoria = await Categoria.findById(req.params.id);
  if (!categoria) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La categoría no existe.');

  const palabras = await Palabra.countDocuments({ categoria: categoria._id });
  if (palabras > 0) {
    throw new ErrorApi(409, 'EN_USO', `No se puede borrar: tiene ${palabras} palabras. Puedes desactivarla.`);
  }

  await categoria.deleteOne();
  res.json({ mensaje: 'Categoría eliminada.' });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
