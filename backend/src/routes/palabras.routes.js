const express = require('express');
const palabras = require('../controllers/palabras.controller');
const { requerirAuth, requerirRol } = require('../middlewares/auth');

const router = express.Router();

router.use(requerirAuth, requerirRol('admin'));

router.get('/', palabras.listar);
router.get('/:id', palabras.obtener);
router.post('/', palabras.crear);
router.put('/:id', palabras.actualizar);
router.delete('/:id', palabras.eliminar);

module.exports = router;
