const db = require('./connection');

const insertExp = db.prepare(`
  INSERT OR IGNORE INTO experiments (id, name, description, target_name, is_demo)
  VALUES (?, ?, ?, ?, ?)
`);

const insertFeature = db.prepare(`
  INSERT OR IGNORE INTO experiment_features
    (experiment_id, feature_key, display_label, min_val, max_val, step_val, default_val, global_importance)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertInstance = db.prepare(`
  INSERT OR IGNORE INTO instances
    (id, experiment_id, label, base_features_json, base_prediction, shap_values_json, lime_values_json)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

insertExp.run(
  'exp-triage-1',
  'Clinical Triage Demo',
  'Sample risk score workbench with SHAP and LIME attributions',
  'Elevated Risk Probability',
  1
);

insertFeature.run('exp-triage-1', 'heart_rate', 'Heart Rate (bpm)', 40, 180, 1, 78, 0.42);
insertFeature.run('exp-triage-1', 'age_norm', 'Normalized Age', 0, 1, 0.01, 0.55, 0.35);

insertInstance.run(
  'inst-101',
  'exp-triage-1',
  'Patient #101 (Borderline)',
  JSON.stringify({ heart_rate: 78, age_norm: 0.55 }),
  0.52,
  JSON.stringify({ heart_rate: 0.14, age_norm: 0.08 }),
  JSON.stringify({ heart_rate: 0.12, age_norm: 0.09 })
);

console.log('Seeded database successfully.');