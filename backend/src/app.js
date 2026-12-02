const express = require('express');
require('./models');

const authRoutes = require('./routes/auth.routes');
const retosRoutes = require('./routes/retos.routes');
const partidasRoutes = require('./routes/partidas.routes');
const categoriasRoutes = require('./routes/categorias.routes');
const palabrasRoutes = require('./routes/palabras.routes');
const logrosRoutes = require('./routes/logros.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const rankingRoutes = require('./routes/ranking.routes');
const propuestasRoutes = require('./routes/propuestas.routes');
const adminRoutes = require('./routes/admin.routes');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errores');

const app = express();

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || 'http://localhost:4200');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json());

app.get('/api/salud', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/retos', retosRoutes);
app.use('/api/partidas', partidasRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/palabras', palabrasRoutes);
app.use('/api/logros', logrosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/ranking', rankingRoutes);
app.use('/api/propuestas', propuestasRoutes);
app.use('/api/admin', adminRoutes);

// Manejo de errores
app.use(rutaNoEncontrada);
app.use(manejarErrores);

module.exports = app;
