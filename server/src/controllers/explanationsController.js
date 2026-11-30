const db = require('../db/connection');
const { computePerturbation } = require('../services/attributionEngine');

function safeParseJson(str, fallback = {}) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function runPerturbation(req, res) {
  try {
    const { experimentId, instanceId, method = 'both', modifiedFeatures = {} } = req.body;

    if (!experimentId || !instanceId) {
      return res.status(400).json({
        error: 'experimentId and instanceId are required'
      });
    }

    const instanceRow = db
      .prepare(
        `
        SELECT id, experiment_id, label, base_features_json, base_prediction, shap_values_json, lime_values_json
        FROM instances
        WHERE id = ? AND experiment_id = ?
        `
      )
      .get(instanceId, experimentId);

    if (!instanceRow) {
      return res.status(404).json({
        error: 'Instance not found for the given experiment'
      });
    }

    const baseFeatures = safeParseJson(instanceRow.base_features_json, {});
    const shapValues = safeParseJson(instanceRow.shap_values_json, {});
    const limeValues = safeParseJson(instanceRow.lime_values_json, {});

    const mergedFeatures = {
      ...baseFeatures,
      ...modifiedFeatures
    };

    const result = computePerturbation({
      basePrediction: instanceRow.base_prediction,
      baseFeatures,
      modifiedFeatures: mergedFeatures,
      shapValues,
      limeValues
    });

    return res.json({
      experimentId,
      instanceId,
      instanceLabel: instanceRow.label,
      method,
      ...result
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to compute perturbation',
      details: err.message
    });
  }
}

module.exports = {
  runPerturbation
};