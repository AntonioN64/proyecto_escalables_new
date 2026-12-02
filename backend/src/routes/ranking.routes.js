const express = require('express');
const { ranking } = require('../controllers/ranking.controller');

const router = express.Router();

router.get('/', ranking);

module.exports = router;
