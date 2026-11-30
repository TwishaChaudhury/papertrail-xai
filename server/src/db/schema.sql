PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS experiments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  target_name TEXT NOT NULL,
  is_demo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS experiment_features (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  experiment_id TEXT NOT NULL,
  feature_key TEXT NOT NULL,
  display_label TEXT NOT NULL,
  min_val REAL NOT NULL,
  max_val REAL NOT NULL,
  step_val REAL NOT NULL DEFAULT 0.01,
  default_val REAL NOT NULL,
  global_importance REAL NOT NULL,
  FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE,
  UNIQUE (experiment_id, feature_key)
);

CREATE TABLE IF NOT EXISTS instances (
  id TEXT PRIMARY KEY,
  experiment_id TEXT NOT NULL,
  label TEXT NOT NULL,
  base_features_json TEXT NOT NULL,
  base_prediction REAL NOT NULL,
  shap_values_json TEXT NOT NULL,
  lime_values_json TEXT NOT NULL,
  FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS snapshots (
  id TEXT PRIMARY KEY,
  experiment_id TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  title TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  method TEXT NOT NULL CHECK (method IN ('shap', 'lime', 'both')),
  perturbed_features_json TEXT NOT NULL,
  original_prediction REAL NOT NULL,
  perturbed_prediction REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE,
  FOREIGN KEY (instance_id) REFERENCES instances(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_features_experiment ON experiment_features(experiment_id);
CREATE INDEX IF NOT EXISTS idx_instances_experiment ON instances(experiment_id);
CREATE INDEX IF NOT EXISTS idx_snapshots_created ON snapshots(created_at DESC);