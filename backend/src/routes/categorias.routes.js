const express = require('express');
const categorias = require('../controllers/categorias.controller');
const { requerirAuth, requerirRol } = require('../middlewares/auth');

const router = express.Router();
const soloAdmin = [requerirAuth, requerirRol('admin')];

router.get('/', categorias.listar);
router.get('/:id', categorias.obtener);

router.post('/', soloAdmin, categorias.crear);
router.put('/:id', soloAdmin, categorias.actualizar);
router.delete('/:id', soloAdmin, categorias.eliminar);

module.exports = router;
