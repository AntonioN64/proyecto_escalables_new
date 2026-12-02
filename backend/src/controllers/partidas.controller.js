const Reto = require('../models/Reto');
const Partida = require('../models/Partida');
const Palabra = require('../models/Palabra');
const DiccionarioValido = require('../models/DiccionarioValido');
const ErrorApi = require('../utils/ErrorApi');
const normalizar = require('../utils/normalizar');
const leerPaginacion = require('../utils/paginacion');
const { hoy } = require('../utils/fechas');
const { formatoValido, calcularResultado, calcularPuntos } = require('../services/juego.service');
const { actualizarRacha } = require('../services/rachas.service');
const { evaluarLogros } = require('../services/logros.service');
const { POPULATE_PALABRA, fichaPalabra, partidaTerminada, datosReto } = require('../utils/respuestas');

async function validarIntento(texto) {
  const intento = normalizar(texto || '');

  if (!formatoValido(intento)) {
    throw new ErrorApi(400, 'INTENTO_INVALIDO', 'El intento debe tener exactamente 5 letras.');
  }

  const enDiccionario = await DiccionarioValido.exists({ normalizada: intento });
  const enBanco = await Palabra.exists({ normalizada: intento });
  if (!enDiccionario && !enBanco) {
    throw new ErrorApi(400, 'INTENTO_INVALIDO', 'Esa palabra no está en el diccionario.');
  }

  return intento;
}

async function enviarIntento(req, res) {
  const { retoId, numeroIntento } = req.body || {};
  if (!retoId) {
    throw new ErrorApi(400, 'VALIDACION', 'Falta el reto.');
  }

  const reto = await Reto.findById(retoId).populate(POPULATE_PALABRA);
  if (!reto || reto.fecha > hoy()) {
    throw new ErrorApi(404, 'NO_ENCONTRADO', 'El reto no existe.');
  }
  const esArchivo = reto.fecha < hoy();
  const respuesta = reto.palabra.normalizada;

  if (!req.usuario) {
    if (esArchivo) {
      throw new ErrorApi(401, 'SIN_TOKEN', 'Inicia sesión para jugar retos anteriores.');
    }
    const numero = parseInt(numeroIntento);
    if (!(numero >= 1 && numero <= 6)) {
      throw new ErrorApi(400, 'VALIDACION', 'El número de intento debe estar entre 1 y 6.');
    }

    const intento = await validarIntento(req.body.intento);
    const resultado = calcularResultado(intento, respuesta);
    const ganada = intento === respuesta;
    const terminada = ganada || numero === 6;

    return res.json({
      intento,
      resultado,
      ganada,
      terminada,
      ficha: terminada ? fichaPalabra(reto.palabra) : null,
    });
  }

  let partida = await Partida.findOne({ usuario: req.usuario._id, reto: reto._id });
  if (partida && partidaTerminada(partida)) {
    throw new ErrorApi(409, 'PARTIDA_TERMINADA', 'Ya jugaste este reto.');
  }

  const intento = await validarIntento(req.body.intento);

  if (!partida) {
    partida = new Partida({ usuario: req.usuario._id, reto: reto._id, esArchivo });
  }

  const resultado = calcularResultado(intento, respuesta);
  partida.intentos.push({ palabra: intento, resultado });
  partida.numIntentos = partida.intentos.length;
  partida.ganada = intento === respuesta;

  const terminada = partidaTerminada(partida);
  let logrosNuevos = [];

  if (terminada) {
    const usuario = req.usuario;

    if (!partida.esArchivo) {
      partida.puntos = calcularPuntos(partida.ganada, partida.numIntentos);
      usuario.puntos = usuario.puntos + partida.puntos;
      actualizarRacha(usuario, partida.ganada, reto.fecha);
    }

    await partida.save();
    logrosNuevos = await evaluarLogros(usuario, partida);
    await usuario.save();
  } else {
    await partida.save();
  }

  res.json({
    intento,
    resultado,
    ganada: partida.ganada,
    terminada,
    puntos: partida.puntos,
    ficha: terminada ? fichaPalabra(reto.palabra) : null,
    logrosNuevos,
  });
}

async function misPartidas(req, res) {
  const { pagina, limite, saltar } = leerPaginacion(req.query);

  const filtro = { usuario: req.usuario._id };
  const total = await Partida.countDocuments(filtro);
  const partidas = await Partida.find(filtro)
    .sort({ createdAt: -1 })
    .skip(saltar)
    .limit(limite)
    .populate({ path: 'reto', populate: POPULATE_PALABRA });

  const resultado = partidas.map((p) => {
    const terminada = partidaTerminada(p);
    return {
      _id: p._id,
      reto: p.reto ? datosReto(p.reto) : null,
      numIntentos: p.numIntentos,
      ganada: p.ganada,
      terminada,
      puntos: p.puntos,
      esArchivo: p.esArchivo,
      fecha: p.updatedAt,
      ficha: terminada && p.reto ? fichaPalabra(p.reto.palabra) : null,
    };
  });

  res.json({ partidas: resultado, pagina, limite, total, paginas: Math.ceil(total / limite) });
}

module.exports = { enviarIntento, misPartidas };
