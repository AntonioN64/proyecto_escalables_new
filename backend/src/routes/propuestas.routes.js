const express = require('express');
const propuestas = require('../controllers/propuestas.controller');
const { requerirAuth, requerirRol } = require('../middlewares/auth');

const router = express.Router();
const soloAdmin = [requerirAuth, requerirRol('admin')];

router.post('/', requerirAuth, propuestas.crear);
router.get('/mias', requerirAuth, propuestas.mias);
router.delete('/:id', requerirAuth, propuestas.cancelar);

router.get('/', soloAdmin, propuestas.listar);
router.patch('/:id', soloAdmin, propuestas.revisar);

module.exports = router;
