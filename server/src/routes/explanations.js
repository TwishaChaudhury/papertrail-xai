const express = require('express');
const { runPerturbation } = require('../controllers/explanationsController');

const router = express.Router();

router.post('/perturbation', runPerturbation);

module.exports = router;