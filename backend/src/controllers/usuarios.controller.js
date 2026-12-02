const bcrypt = require('bcrypt');
const Usuario = require('../models/Usuario');
const Partida = require('../models/Partida');
const Propuesta = require('../models/Propuesta');
const Palabra = require('../models/Palabra');
const ErrorApi = require('../utils/ErrorApi');
const leerPaginacion = require('../utils/paginacion');
const { partidaTerminada } = require('../utils/respuestas');

async function borrarDatosDeUsuario(usuarioId) {
  await Partida.deleteMany({ usuario: usuarioId });
  await Propuesta.deleteMany({ usuario: usuarioId });
  await Palabra.updateMany({ propuestaPor: usuarioId }, { propuestaPor: null });
}

async function estadisticas(req, res) {
  const usuario = await Usuario.findById(req.usuario._id).populate('logros.logro');

  const partidas = await Partida.find({ usuario: usuario._id }).populate({
    path: 'reto',
    populate: { path: 'palabra', select: 'categoria', populate: { path: 'categoria', select: 'nombre' } },
  });

  const terminadas = partidas.filter((p) => partidaTerminada(p));
  const ganadas = terminadas.filter((p) => p.ganada);

  const repartoIntentos = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (const p of ganadas) {
    repartoIntentos[p.numIntentos]++;
  }

  const porCategoria = {};
  for (const p of ganadas) {
    const categoria = p.reto && p.reto.palabra && p.reto.palabra.categoria;
    const nombre = categoria ? categoria.nombre : 'Sin categoría';
    porCategoria[nombre] = (porCategoria[nombre] || 0) + 1;
  }
  const aciertosPorCategoria = Object.keys(porCategoria).map((nombre) => ({
    categoria: nombre,
    ganadas: porCategoria[nombre],
  }));

  res.json({
    rachaActual: usuario.rachaActual,
    rachaMaxima: usuario.rachaMaxima,
    puntos: usuario.puntos,
    jugadas: terminadas.length,
    ganadas: ganadas.length,
    porcentajeVictorias: terminadas.length ? Math.round((ganadas.length / terminadas.length) * 100) : 0,
    repartoIntentos,
    aciertosPorCategoria,
    logros: usuario.logros
      .filter((l) => l.logro)
      .map((l) => ({
        clave: l.logro.clave,
        nombre: l.logro.nombre,
        descripcion: l.logro.descripcion,
        fecha: l.fecha,
      })),
  });
}

async function actualizarYo(req, res) {
  const usuario = await Usuario.findById(req.usuario._id).select('+passwordHash');
  const { username, email, password, passwordActual } = req.body || {};

  const cambiaEmail = email !== undefined && email.trim().toLowerCase() !== usuario.email;
  if (cambiaEmail || password) {
    if (!passwordActual || !(await bcrypt.compare(passwordActual, usuario.passwordHash))) {
      throw new ErrorApi(400, 'VALIDACION', 'La contraseña actual es incorrecta.');
    }
  }

  if (username !== undefined) usuario.username = username;
  if (email !== undefined) usuario.email = email;
  if (password) {
    if (password.length < 8) {
      throw new ErrorApi(400, 'VALIDACION', 'La contraseña nueva debe tener al menos 8 caracteres.');
    }
    usuario.passwordHash = await bcrypt.hash(password, 10);
  }

  await usuario.save();
  res.json({ usuario });
}

async function eliminarYo(req, res) {
  const usuario = await Usuario.findById(req.usuario._id).select('+passwordHash');
  const { password } = req.body || {};

  if (!password || !(await bcrypt.compare(password, usuario.passwordHash))) {
    throw new ErrorApi(400, 'VALIDACION', 'La contraseña es incorrecta.');
  }

  await borrarDatosDeUsuario(usuario._id);
  await usuario.deleteOne();
  res.json({ mensaje: 'Tu cuenta fue eliminada.' });
}

async function listar(req, res) {
  const { pagina, limite, saltar } = leerPaginacion(req.query);

  const filtro = {};
  if (req.query.q) {
    const texto = String(req.query.q).toLowerCase().replace(/[^a-z0-9_.@]/g, '');
    filtro.$or = [{ username: { $regex: texto } }, { email: { $regex: texto } }];
  }
  if (req.query.rol) filtro.rol = req.query.rol;

  const total = await Usuario.countDocuments(filtro);
  const usuarios = await Usuario.find(filtro).sort({ createdAt: -1 }).skip(saltar).limit(limite);

  res.json({ usuarios, pagina, limite, total, paginas: Math.ceil(total / limite) });
}

async function obtener(req, res) {
  const usuario = await Usuario.findById(req.params.id);
  if (!usuario) throw new ErrorApi(404, 'NO_ENCONTRADO', 'El usuario no existe.');
  res.json({ usuario });
}

async function cambiarRol(req, res) {
  const usuario = await Usuario.findById(req.params.id);
  if (!usuario) throw new ErrorApi(404, 'NO_ENCONTRADO', 'El usuario no existe.');

  if (String(usuario._id) === String(req.usuario._id)) {
    throw new ErrorApi(400, 'VALIDACION', 'No puedes cambiar tu propio rol.');
  }

  usuario.rol = (req.body || {}).rol;
  await usuario.save();
  res.json({ usuario });
}

async function eliminar(req, res) {
  const usuario = await Usuario.findById(req.params.id);
  if (!usuario) throw new ErrorApi(404, 'NO_ENCONTRADO', 'El usuario no existe.');

  if (String(usuario._id) === String(req.usuario._id)) {
    throw new ErrorApi(400, 'VALIDACION', 'Para borrar tu propia cuenta usa la página de tu cuenta.');
  }

  await borrarDatosDeUsuario(usuario._id);
  await usuario.deleteOne();
  res.json({ mensaje: 'Usuario eliminado.' });
}

module.exports = { estadisticas, actualizarYo, eliminarYo, listar, obtener, cambiarRol, eliminar };
