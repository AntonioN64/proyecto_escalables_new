const Propuesta = require('../models/Propuesta');
const Palabra = require('../models/Palabra');
const Categoria = require('../models/Categoria');
const Usuario = require('../models/Usuario');
const ErrorApi = require('../utils/ErrorApi');
const normalizar = require('../utils/normalizar');
const leerPaginacion = require('../utils/paginacion');
const { evaluarLogros } = require('../services/logros.service');

async function crear(req, res) {
  const { termino, definicion, dato, categoria } = req.body || {};

  if (categoria) {
    const cat = await Categoria.findById(categoria);
    if (!cat || !cat.activa) throw new ErrorApi(400, 'VALIDACION', 'La categoría no existe.');
  }

  if (termino) {
    const texto = normalizar(termino);
    if (await Palabra.exists({ normalizada: texto })) {
      throw new ErrorApi(409, 'DUPLICADO', 'Esa palabra ya está en el banco.');
    }
    if (await Propuesta.exists({ termino: texto, estado: 'pendiente' })) {
      throw new ErrorApi(409, 'DUPLICADO', 'Alguien ya propuso esa palabra y está en revisión.');
    }
  }

  const propuesta = await Propuesta.create({
    usuario: req.usuario._id,
    termino,
    definicion,
    dato,
    categoria,
  });
  res.status(201).json({ propuesta });
}

async function mias(req, res) {
  const propuestas = await Propuesta.find({ usuario: req.usuario._id })
    .sort({ createdAt: -1 })
    .populate('categoria', 'clave nombre');
  res.json({ propuestas });
}

async function cancelar(req, res) {
  const propuesta = await Propuesta.findOne({ _id: req.params.id, usuario: req.usuario._id });
  if (!propuesta) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La propuesta no existe.');

  if (propuesta.estado !== 'pendiente') {
    throw new ErrorApi(409, 'YA_REVISADA', 'Solo puedes cancelar propuestas pendientes.');
  }

  await propuesta.deleteOne();
  res.json({ mensaje: 'Propuesta cancelada.' });
}

async function listar(req, res) {
  const { pagina, limite, saltar } = leerPaginacion(req.query);

  const filtro = {};
  if (req.query.estado) filtro.estado = req.query.estado;

  const total = await Propuesta.countDocuments(filtro);
  const propuestas = await Propuesta.find(filtro)
    .sort({ createdAt: -1 })
    .skip(saltar)
    .limit(limite)
    .populate('usuario', 'username')
    .populate('categoria', 'clave nombre');

  res.json({ propuestas, pagina, limite, total, paginas: Math.ceil(total / limite) });
}

async function revisar(req, res) {
  const { estado, comentarioAdmin } = req.body || {};
  if (!['aprobada', 'rechazada'].includes(estado)) {
    throw new ErrorApi(400, 'VALIDACION', 'El estado debe ser aprobada o rechazada.');
  }

  const propuesta = await Propuesta.findById(req.params.id);
  if (!propuesta) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La propuesta no existe.');
  if (propuesta.estado !== 'pendiente') {
    throw new ErrorApi(409, 'YA_REVISADA', 'Esta propuesta ya fue revisada.');
  }

  let palabra = null;
  if (estado === 'aprobada') {
    if (await Palabra.exists({ normalizada: propuesta.termino })) {
      throw new ErrorApi(409, 'DUPLICADO', 'Esa palabra ya está en el banco. Recházala.');
    }
    palabra = await Palabra.create({
      termino: propuesta.termino,
      definicion: propuesta.definicion,
      dato: propuesta.dato,
      categoria: propuesta.categoria,
      propuestaPor: propuesta.usuario,
    });
  }

  propuesta.estado = estado;
  propuesta.comentarioAdmin = comentarioAdmin;
  propuesta.revisadaPor = req.usuario._id;
  propuesta.revisadaEn = new Date();
  await propuesta.save();

  if (estado === 'aprobada') {
    const autor = await Usuario.findById(propuesta.usuario);
    if (autor) {
      await evaluarLogros(autor, null);
      await autor.save();
    }
  }

  res.json({ propuesta, palabra });
}

async function eliminar(req, res) {
  const propuesta = await Propuesta.findById(req.params.id);
  if (!propuesta) throw new ErrorApi(404, 'NO_ENCONTRADO', 'La propuesta no existe.');

  if (propuesta.estado === 'pendiente') {
    throw new ErrorApi(409, 'PENDIENTE', 'Primero aprueba o rechaza la propuesta.');
  }

  await propuesta.deleteOne();
  res.json({ mensaje: 'Propuesta eliminada.' });
}

module.exports = { crear, mias, cancelar, listar, revisar, eliminar };
