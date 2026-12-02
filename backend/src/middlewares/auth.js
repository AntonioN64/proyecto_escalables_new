const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const ErrorApi = require('../utils/ErrorApi');

async function obtenerUsuarioDelToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;

  const token = header.slice(7);
  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new ErrorApi(401, 'TOKEN_INVALIDO', 'Tu sesión no es válida o ya expiró. Inicia sesión de nuevo.');
  }

  const usuario = await Usuario.findById(datos.id);
  if (!usuario) {
    throw new ErrorApi(401, 'TOKEN_INVALIDO', 'La cuenta de esta sesión ya no existe.');
  }
  return usuario;
}

// Revisa que venga un token válido
async function requerirAuth(req, res, next) {
  const usuario = await obtenerUsuarioDelToken(req);
  if (!usuario) {
    throw new ErrorApi(401, 'SIN_TOKEN', 'Necesitas iniciar sesión.');
  }
  req.usuario = usuario;
  next();
}

async function authOpcional(req, res, next) {
  req.usuario = await obtenerUsuarioDelToken(req);
  next();
}

function requerirRol(rol) {
  return (req, res, next) => {
    if (req.usuario.rol !== rol) {
      throw new ErrorApi(403, 'SIN_PERMISO', 'No tienes permiso para hacer esto.');
    }
    next();
  };
}

module.exports = { requerirAuth, authOpcional, requerirRol };
