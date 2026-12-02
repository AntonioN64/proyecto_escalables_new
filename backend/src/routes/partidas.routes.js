const express = require('express');
const { enviarIntento, misPartidas } = require('../controllers/partidas.controller');
const { requerirAuth, authOpcional } = require('../middlewares/auth');

const router = express.Router();

router.post('/intento', authOpcional, enviarIntento);
router.get('/mias', requerirAuth, misPartidas);

module.exports = router;
