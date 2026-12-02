const express = require('express');
const usuarios = require('../controllers/usuarios.controller');
const { requerirAuth, requerirRol } = require('../middlewares/auth');

const router = express.Router();
const soloAdmin = [requerirAuth, requerirRol('admin')];

router.get('/estadisticas', requerirAuth, usuarios.estadisticas);
router.put('/yo', requerirAuth, usuarios.actualizarYo);
router.delete('/yo', requerirAuth, usuarios.eliminarYo);

router.get('/', soloAdmin, usuarios.listar);
router.get('/:id', soloAdmin, usuarios.obtener);
router.patch('/:id', soloAdmin, usuarios.cambiarRol);
router.delete('/:id', soloAdmin, usuarios.eliminar);

module.exports = router;
