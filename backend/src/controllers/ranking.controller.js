const Usuario = require('../models/Usuario');
const Partida = require('../models/Partida');
const Reto = require('../models/Reto');
const ErrorApi = require('../utils/ErrorApi');
const leerPaginacion = require('../utils/paginacion');
const { hoy } = require('../utils/fechas');

async function ranking(req, res) {
  const periodo = req.query.periodo || 'global';
  const { pagina, limite, saltar } = leerPaginacion(req.query);

  if (!['dia', 'semana', 'global'].includes(periodo)) {
    throw new ErrorApi(400, 'VALIDACION', 'El periodo debe ser dia, semana o global.');
  }

  if (periodo === 'global') {
    const filtro = { puntos: { $gt: 0 } };
    const total = await Usuario.countDocuments(filtro);
    const usuarios = await Usuario.find(filtro)
      .sort({ puntos: -1, username: 1 })
      .skip(saltar)
      .limit(limite);

    const lista = usuarios.map((u, i) => ({
      posicion: saltar + i + 1,
      username: u.username,
      puntos: u.puntos,
      rachaActual: u.rachaActual,
    }));
    return res.json({ periodo, ranking: lista, pagina, limite, total, paginas: Math.ceil(total / limite) });
  }

  const fin = hoy();
  const inicio = periodo === 'dia' ? fin : new Date(fin.getTime() - 6 * 24 * 60 * 60 * 1000);
  const retos = await Reto.find({ fecha: { $gte: inicio, $lte: fin } });

  const partidas = await Partida.find({
    reto: { $in: retos.map((r) => r._id) },
    esArchivo: false,
    puntos: { $gt: 0 },
  }).populate('usuario', 'username');

  const totales = {};
  for (const p of partidas) {
    if (!p.usuario) continue;
    const id = String(p.usuario._id);
    if (!totales[id]) totales[id] = { username: p.usuario.username, puntos: 0, ganadas: 0 };
    totales[id].puntos += p.puntos;
    totales[id].ganadas += 1;
    if (periodo === 'dia') totales[id].intentos = p.numIntentos;
  }

  const ordenados = Object.values(totales).sort(
    (a, b) => b.puntos - a.puntos || a.username.localeCompare(b.username)
  );
  const lista = ordenados.slice(saltar, saltar + limite).map((u, i) => ({ posicion: saltar + i + 1, ...u }));

  res.json({
    periodo,
    ranking: lista,
    pagina,
    limite,
    total: ordenados.length,
    paginas: Math.ceil(ordenados.length / limite),
  });
}

module.exports = { ranking };
