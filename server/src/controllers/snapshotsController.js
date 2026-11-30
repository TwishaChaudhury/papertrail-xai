const crypto = require('crypto');
const db = require('../db/connection');
const { formatSnapshotReport } = require('../services/reportExporter');

function safeParseJson(str, fallback = {}) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function getAllSnapshots(req, res) {
  try {
    const rows = db
      .prepare(
        `
        SELECT id, experiment_id, instance_id, title, notes, method,
               perturbed_features_json, original_prediction, perturbed_prediction, created_at
        FROM snapshots
        ORDER BY created_at DESC, rowid DESC
        `
      )
      .all();

    const snapshots = rows.map((row) => ({
      ...row,
      perturbedFeatures: safeParseJson(row.perturbed_features_json, {})
    }));

    return res.json({ snapshots });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load snapshots', details: err.message });
  }
}

function createSnapshot(req, res) {
  try {
    const {
      experimentId,
      instanceId,
      title,
      notes = '',
      method = 'both',
      perturbedFeatures = {},
      originalPrediction,
      perturbedPrediction
    } = req.body;

    if (!experimentId || !instanceId || !title) {
      return res.status(400).json({
        error: 'experimentId, instanceId, and title are required'
      });
    }

    if (typeof originalPrediction !== 'number' || typeof perturbedPrediction !== 'number') {
      return res.status(400).json({
        error: 'originalPrediction and perturbedPrediction must be numbers'
      });
    }

    const validMethod = ['shap', 'lime', 'both'].includes(method) ? method : 'both';
    const id = `snap-${crypto.randomUUID().slice(0, 8)}`;
    const perturbedJson = JSON.stringify(perturbedFeatures);

    db.prepare(
      `
      INSERT INTO snapshots (
        id, experiment_id, instance_id, title, notes, method,
        perturbed_features_json, original_prediction, perturbed_prediction
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `
    ).run(
      id,
      experimentId,
      instanceId,
      title.trim(),
      String(notes),
      validMethod,
      perturbedJson,
      originalPrediction,
      perturbedPrediction
    );

    const created = db
      .prepare(
        `
        SELECT id, experiment_id, instance_id, title, notes, method,
               perturbed_features_json, original_prediction, perturbed_prediction, created_at
        FROM snapshots
        WHERE id = ?
        `
      )
      .get(id);

    return res.status(201).json({
      snapshot: {
        ...created,
        perturbedFeatures: safeParseJson(created.perturbed_features_json, {})
      }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create snapshot', details: err.message });
  }
}

function deleteSnapshot(req, res) {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM snapshots WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Snapshot not found' });
    }

    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete snapshot', details: err.message });
  }
}

function exportSnapshot(req, res) {
  try {
    const { id } = req.params;
    const format = String(req.query.format || 'json').toLowerCase();

    const snapshot = db
      .prepare(
        `
        SELECT id, experiment_id, instance_id, title, notes, method,
               perturbed_features_json, original_prediction, perturbed_prediction, created_at
        FROM snapshots
        WHERE id = ?
        `
      )
      .get(id);

    if (!snapshot) {
      return res.status(404).json({ error: 'Snapshot not found' });
    }

    const report = formatSnapshotReport(snapshot, format);
    res.setHeader('Content-Type', report.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${report.filename}"`);
    return res.send(report.body);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to export snapshot', details: err.message });
  }
}

module.exports = {
  getAllSnapshots,
  createSnapshot,
  deleteSnapshot,
  exportSnapshot
};