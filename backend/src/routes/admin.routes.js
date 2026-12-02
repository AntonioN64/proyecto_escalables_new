const express = require('express');
const propuestas = require('../controllers/propuestas.controller');
const { requerirAuth, requerirRol } = require('../middlewares/auth');

const router = express.Router();

router.use(requerirAuth, requerirRol('admin'));

router.delete('/propuestas/:id', propuestas.eliminar);

module.exports = router;
