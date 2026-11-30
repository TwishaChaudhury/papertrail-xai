export default function CounterfactualSandbox({
  features = [],
  baseFeatures = {},
  modifiedFeatures = {},
  onChangeFeature,
  onReset,
  loading = false
}) {
  if (!features.length) {
    return (
      <section style={styles.card}>
        <h2 style={styles.heading}>Counterfactual "What-If" Sandbox</h2>
        <p style={styles.muted}>No adjustable features found for this experiment.</p>
      </section>
    );
  }

  return (
    <section style={styles.card}>
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.heading}>Counterfactual "What-If" Sandbox</h2>
          <p style={styles.subtext}>
            Move sliders to perturb feature values and observe prediction shifts in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={loading}
          style={styles.resetBtn}
        >
          Reset Sliders
        </button>
      </div>

      <div style={styles.list}>
        {features.map((feat) => {
          const key = feat.feature_key;
          const baseVal = Number(baseFeatures[key] ?? feat.default_val ?? 0);
          const currentVal = Number(modifiedFeatures[key] ?? baseVal);
          const diff = Number((currentVal - baseVal).toFixed(4));

          return (
            <div key={key} style={styles.featureBox}>
              <div style={styles.labelRow}>
                <label htmlFor={`slider-${key}`} style={styles.label}>
                  {feat.display_label} <code>({key})</code>
                </label>
                <span style={styles.valueBadge}>
                  {currentVal}
                  {diff !== 0 && (
                    <strong
                      style={{
                        marginLeft: 6,
                        color: diff > 0 ? '#15803d' : '#b91c1c'
                      }}
                    >
                      ({diff > 0 ? `+${diff}` : diff} vs base {baseVal})
                    </strong>
                  )}
                </span>
              </div>

              <input
                id={`slider-${key}`}
                type="range"
                min={feat.min_val}
                max={feat.max_val}
                step={feat.step_val || 0.01}
                value={currentVal}
                onChange={(e) => onChangeFeature(key, e.target.value)}
                style={styles.slider}
              />

              <div style={styles.boundsRow}>
                <span>Min: {feat.min_val}</span>
                <span>Base: {baseVal}</span>
                <span>Max: {feat.max_val}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const styles = {
  card: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: 18,
    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)'
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14
  },
  heading: {
    margin: 0,
    fontSize: 18,
    color: '#0f172a'
  },
  subtext: {
    margin: '4px 0 0',
    fontSize: 13,
    color: '#64748b'
  },
  muted: {
    color: '#64748b',
    fontSize: 14
  },
  resetBtn: {
    padding: '7px 12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    color: '#0f172a',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14
  },
  featureBox: {
    padding: 12,
    borderRadius: 10,
    background: '#f8fafc',
    border: '1px solid #e2e8f0'
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap'
  },
  label: {
    fontSize: 14,
    fontWeight: 600,
    color: '#1e293b'
  },
  valueBadge: {
    fontSize: 13,
    fontFamily: 'monospace',
    color: '#0f172a'
  },
  slider: {
    width: '100%',
    cursor: 'pointer'
  },
  boundsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 11,
    color: '#64748b',
    marginTop: 4
  }
};