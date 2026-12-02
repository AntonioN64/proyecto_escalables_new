const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const ErrorApi = require('../utils/ErrorApi');

function generarToken(usuario) {
  return jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function registro(req, res) {
  const { username, email, password } = req.body || {};

  if (!password || password.length < 8) {
    throw new ErrorApi(400, 'VALIDACION', 'La contraseña debe tener al menos 8 caracteres.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const usuario = await Usuario.create({ username, email, passwordHash });

  res.status(201).json({ token: generarToken(usuario), usuario });
}

async function login(req, res) {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw new ErrorApi(400, 'VALIDACION', 'Escribe tu correo y tu contraseña.');
  }

  const texto = String(email).trim().toLowerCase();
  const usuario = await Usuario.findOne({ $or: [{ email: texto }, { username: texto }] }).select('+passwordHash');

  if (!usuario || !(await bcrypt.compare(password, usuario.passwordHash))) {
    throw new ErrorApi(401, 'CREDENCIALES_INVALIDAS', 'El correo o la contraseña son incorrectos.');
  }

  res.json({ token: generarToken(usuario), usuario });
}

async function yo(req, res) {
  res.json({ usuario: req.usuario });
}

module.exports = { registro, login, yo };
