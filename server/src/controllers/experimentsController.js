const db = require('../db/connection');

function safeParseJson(str, fallback = {}) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function getAllExperiments(req, res) {
  try {
    const experiments = db
      .prepare(
        `
        SELECT id, name, description, target_name, is_demo, created_at
        FROM experiments
        ORDER BY created_at DESC
        `
      )
      .all();

    return res.json({ experiments });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load experiments', details: err.message });
  }
}

function getExperimentById(req, res) {
  try {
    const { id } = req.params;

    const experiment = db
      .prepare(
        `
        SELECT id, name, description, target_name, is_demo, created_at
        FROM experiments
        WHERE id = ?
        `
      )
      .get(id);

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    const features = db
      .prepare(
        `
        SELECT id, experiment_id, feature_key, display_label, min_val, max_val, step_val, default_val, global_importance
        FROM experiment_features
        WHERE experiment_id = ?
        ORDER BY global_importance DESC, id ASC
        `
      )
      .all(id);

    const rawInstances = db
      .prepare(
        `
        SELECT id, experiment_id, label, base_features_json, base_prediction, shap_values_json, lime_values_json
        FROM instances
        WHERE experiment_id = ?
        ORDER BY id ASC
        `
      )
      .all(id);

    const instances = rawInstances.map((row) => ({
      id: row.id,
      experimentId: row.experiment_id,
      label: row.label,
      baseFeatures: safeParseJson(row.base_features_json, {}),
      basePrediction: row.base_prediction,
      shapValues: safeParseJson(row.shap_values_json, {}),
      limeValues: safeParseJson(row.lime_values_json, {})
    }));

    return res.json({
      experiment,
      features,
      instances
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load experiment details', details: err.message });
  }
}

module.exports = {
  getAllExperiments,
  getExperimentById
};