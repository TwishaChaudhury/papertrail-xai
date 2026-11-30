const express = require('express');
const {
  getAllExperiments,
  getExperimentById
} = require('../controllers/experimentsController');

const router = express.Router();

router.get('/', getAllExperiments);
router.get('/:id', getExperimentById);

module.exports = router;