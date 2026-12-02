const express = require('express');
const logros = require('../controllers/logros.controller');
const { requerirAuth, requerirRol } = require('../middlewares/auth');

const router = express.Router();
const soloAdmin = [requerirAuth, requerirRol('admin')];

router.get('/', requerirAuth, logros.listar);
router.get('/:id', requerirAuth, logros.obtener);

router.post('/', soloAdmin, logros.crear);
router.put('/:id', soloAdmin, logros.actualizar);
router.delete('/:id', soloAdmin, logros.eliminar);

module.exports = router;
