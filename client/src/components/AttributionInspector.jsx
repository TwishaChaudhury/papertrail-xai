export default function AttributionInspector({
  targetName = 'Prediction Score',
  instance,
  features = [],
  perturbationResult,
  method = 'both',
  onMethodChange,
  loading = false
}) {
  if (!instance) {
    return (
      <section style={styles.card}>
        <h2 style={styles.heading}>Attribution Inspector</h2>
        <p style={styles.muted}>Select an instance to inspect SHAP and LIME attributions.</p>
      </section>
    );
  }

  const basePred = Number(
    perturbationResult?.originalPrediction ?? instance.basePrediction ?? 0
  );
  const nextPred = Number(
    perturbationResult?.perturbedPrediction ?? instance.basePrediction ?? 0
  );
  const deltaPred = Number((nextPred - basePred).toFixed(4));
  const shifts = perturbationResult?.attributionShifts || {};

  const showShap = method === 'shap' || method === 'both';
  const showLime = method === 'lime' || method === 'both';

  return (
    <section style={styles.card}>
      <div style={styles.topRow}>
        <div>
          <h2 style={styles.heading}>Attribution Inspector</h2>
          <p style={styles.subtext}>
            Target: <strong>{targetName}</strong> · Instance: <strong>{instance.label}</strong>
          </p>
        </div>

        <div style={styles.methodGroup} role="group" aria-label="Attribution method">
          {['both', 'shap', 'lime'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onMethodChange(m)}
              style={{
                ...styles.methodBtn,
                ...(method === m ? styles.methodBtnActive : {})
              }}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.metricsGrid}>
        <div style={styles.metricBox}>
          <span style={styles.metricLabel}>Baseline Score</span>
          <strong style={styles.metricValue}>{basePred.toFixed(4)}</strong>
        </div>

        <div style={styles.metricBox}>
          <span style={styles.metricLabel}>Perturbed Score</span>
          <strong style={styles.metricValue}>
            {loading ? 'Updating...' : nextPred.toFixed(4)}
          </strong>
        </div>

        <div style={styles.metricBox}>
          <span style={styles.metricLabel}>Score Delta</span>
          <strong
            style={{
              ...styles.metricValue,
              color: deltaPred > 0 ? '#15803d' : deltaPred < 0 ? '#b91c1c' : '#0f172a'
            }}
          >
            {deltaPred > 0 ? `+${deltaPred.toFixed(4)}` : deltaPred.toFixed(4)}
          </strong>
        </div>
      </div>

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Feature</th>
              {showShap && <th style={styles.th}>SHAP</th>}
              {showLime && <th style={styles.th}>LIME</th>}
              <th style={styles.th}>Perturbation Shift</th>
            </tr>
          </thead>
          <tbody>
            {features.map((feat) => {
              const key = feat.feature_key;
              const shiftObj = shifts[key];
              const shapVal = Number(
                shiftObj?.shapCurrent ?? instance.shapValues?.[key] ?? 0
              );
              const limeVal = Number(
                shiftObj?.limeCurrent ?? instance.limeValues?.[key] ?? 0
              );
              const deltaVal = Number(shiftObj?.shapDelta ?? 0);

              return (
                <tr key={key}>
                  <td style={styles.td}>
                    <strong>{feat.display_label}</strong>
                    <div style={styles.smallKey}>{key}</div>
                  </td>

                  {showShap && (
                    <td style={styles.tdMono}>
                      <div style={styles.barTrack}>
                        <div
                          style={{
                            ...styles.barFill,
                            width: `${Math.min(100, Math.abs(shapVal) * 250)}%`,
                            background: shapVal >= 0 ? '#2563eb' : '#ea580c'
                          }}
                        />
                      </div>
                      <span>{shapVal >= 0 ? `+${shapVal.toFixed(4)}` : shapVal.toFixed(4)}</span>
                    </td>
                  )}

                  {showLime && (
                    <td style={styles.tdMono}>
                      <div style={styles.barTrack}>
                        <div
                          style={{
                            ...styles.barFill,
                            width: `${Math.min(100, Math.abs(limeVal) * 250)}%`,
                            background: limeVal >= 0 ? '#0d9488' : '#db2777'
                          }}
                        />
                      </div>
                      <span>{limeVal >= 0 ? `+${limeVal.toFixed(4)}` : limeVal.toFixed(4)}</span>
                    </td>
                  )}

                  <td style={styles.tdMono}>
                    {deltaVal === 0 ? (
                      <span style={styles.muted}>0.0000</span>
                    ) : (
                      <span
                        style={{
                          color: deltaVal > 0 ? '#15803d' : '#b91c1c',
                          fontWeight: 600
                        }}
                      >
                        {deltaVal > 0 ? `+${deltaVal.toFixed(4)}` : deltaVal.toFixed(4)}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
    flexWrap: 'wrap'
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
    fontSize: 13
  },
  methodGroup: {
    display: 'flex',
    gap: 6
  },
  methodBtn: {
    padding: '6px 10px',
    borderRadius: 7,
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    color: '#334155',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer'
  },
  methodBtnActive: {
    background: '#0f172a',
    color: '#ffffff',
    borderColor: '#0f172a'
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: 10,
    marginBottom: 16
  },
  metricBox: {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 10,
    padding: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 4
  },
  metricLabel: {
    fontSize: 12,
    color: '#64748b'
  },
  metricValue: {
    fontSize: 18,
    fontFamily: 'monospace',
    color: '#0f172a'
  },
  tableWrap: {
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 13
  },
  th: {
    textAlign: 'left',
    padding: '8px 10px',
    borderBottom: '1px solid #e2e8f0',
    color: '#475569',
    fontWeight: 700
  },
  td: {
    padding: '10px',
    borderBottom: '1px solid #f1f5f9',
    color: '#1e293b',
    verticalAlign: 'middle'
  },
  tdMono: {
    padding: '10px',
    borderBottom: '1px solid #f1f5f9',
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#0f172a',
    verticalAlign: 'middle'
  },
  smallKey: {
    fontSize: 11,
    color: '#94a3b8',
    fontFamily: 'monospace'
  },
  barTrack: {
    width: 90,
    height: 6,
    background: '#e2e8f0',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 4
  },
  barFill: {
    height: '100%',
    borderRadius: 999
  }
};