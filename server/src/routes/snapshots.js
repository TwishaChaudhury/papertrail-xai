const express = require('express');
const {
  getAllSnapshots,
  createSnapshot,
  deleteSnapshot,
  exportSnapshot
} = require('../controllers/snapshotsController');

const router = express.Router();

router.get('/', getAllSnapshots);
router.post('/', createSnapshot);
router.delete('/:id', deleteSnapshot);
router.get('/:id/export', exportSnapshot);

module.exports = router;