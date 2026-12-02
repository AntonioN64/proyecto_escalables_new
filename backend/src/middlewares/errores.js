const ErrorApi = require('../utils/ErrorApi');

function rutaNoEncontrada(req, res, next) {
  next(new ErrorApi(404, 'RUTA_NO_ENCONTRADA', `No existe la ruta ${req.method} ${req.originalUrl}`));
}

function manejarErrores(err, req, res, next) {
  let status = 500;
  let codigo = 'ERROR_INTERNO';
  let mensaje = 'Ocurrió un error inesperado.';

  if (err instanceof ErrorApi) {
    status = err.status;
    codigo = err.codigo;
    mensaje = err.message;
  } else if (err.name === 'ValidationError') {
    status = 400;
    codigo = 'VALIDACION';
    mensaje = Object.values(err.errors)[0].message;
  } else if (err.name === 'CastError') {
    status = 400;
    codigo = 'ID_INVALIDO';
    mensaje = 'El identificador no es válido.';
  } else if (err.code === 11000) {
    status = 409;
    codigo = 'DUPLICADO';
    const campo = Object.keys(err.keyValue || {})[0];
    mensaje = campo ? `Ya existe un registro con ese ${campo}.` : 'El registro ya existe.';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    codigo = 'JSON_INVALIDO';
    mensaje = 'El cuerpo de la petición no es un JSON válido.';
  }

  if (status === 500) {
    console.error(err);
  }

  res.status(status).json({ error: { codigo, mensaje } });
}

module.exports = { rutaNoEncontrada, manejarErrores };
