const express = require('express');
const retos = require('../controllers/retos.controller');
const { requerirAuth, authOpcional, requerirRol } = require('../middlewares/auth');

const router = express.Router();
const soloAdmin = [requerirAuth, requerirRol('admin')];

router.get('/hoy', authOpcional, retos.retoDeHoy);
router.get('/archivo', requerirAuth, retos.archivo);
router.get('/:id', requerirAuth, retos.retoPorId);

router.get('/', soloAdmin, retos.listar);
router.post('/', soloAdmin, retos.crear);
router.put('/:id', soloAdmin, retos.actualizar);
router.delete('/:id', soloAdmin, retos.eliminar);

module.exports = router;
