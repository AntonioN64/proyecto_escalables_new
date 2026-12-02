const Palabra = require('../models/Palabra');
const Reto = require('../models/Reto');
const ErrorApi = require('../utils/ErrorApi');
const normalizar = require('../utils/normalizar');
const leerPaginacion = require('../utils/paginacion');

async function listar(req, res) {
  const { pagina, limite, saltar } = leerPaginacion(req.query);

  const filtro = {};
  if (req.query.q) {
    const texto = normalizar(req.query.q).replace(/[^A-ZÑ]/g, '');
    filtro.normalizada = { $regex: '^' + texto };
  }
  if (req.query.categoria) filtro.categoria = req.query.categoria;
  if (req.query.activa === 'true') filtro.activa = true;
  if (req.query.activa === 'false') filtro.activa = false;

  const total = await Palabra.countDocuments(filtro);
  const palabras = await Palabra.find(filtro)
    .sort({ termino: 1 })
    .skip(saltar)
    .limit(limite)
    .populate('categoria', 'clave nombre');

  res.json({ palabras, pagina, limite, total, paginas: Math.ceil(total / limite) });
}

async function obtener(req, res) {
  const palabra = await Palabra.findById(req.params.id).populate('categoria', 'clave nombre');
  if (!palabra) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La palabra no existe.');
  res.json({ palabra });
}

async function crear(req, res) {
  const { termino, definicion, dato, categoria, activa } = req.body || {};
  const palabra = await Palabra.create({ termino, definicion, dato, categoria, activa });
  res.status(201).json({ palabra });
}

async function actualizar(req, res) {
  const palabra = await Palabra.findById(req.params.id);
  if (!palabra) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La palabra no existe.');

  const { termino, definicion, dato, categoria, activa } = req.body || {};
  if (termino !== undefined) palabra.termino = termino;
  if (definicion !== undefined) palabra.definicion = definicion;
  if (dato !== undefined) palabra.dato = dato;
  if (categoria !== undefined) palabra.categoria = categoria;
  if (activa !== undefined) palabra.activa = activa;

  await palabra.save();
  res.json({ palabra });
}

async function eliminar(req, res) {
  const palabra = await Palabra.findById(req.params.id);
  if (!palabra) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La palabra no existe.');

  const usada = await Reto.exists({ palabra: palabra._id });
  if (usada) {
    throw new ErrorApi(409, 'EN_USO', 'No se puede borrar: ya se usó en un reto. Puedes desactivarla.');
  }

  await palabra.deleteOne();
  res.json({ mensaje: 'Palabra eliminada.' });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
