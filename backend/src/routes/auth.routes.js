const express = require('express');
const { registro, login, yo } = require('../controllers/auth.controller');
const { requerirAuth } = require('../middlewares/auth');

const router = express.Router();

router.post('/registro', registro);
router.post('/login', login);
router.get('/yo', requerirAuth, yo);

module.exports = router;
