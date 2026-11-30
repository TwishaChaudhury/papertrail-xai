import { useState } from 'react';

export default function SnapshotDrawer({
  snapshots = [],
  onSaveSnapshot,
  onDeleteSnapshot,
  onOpenExport,
  saving = false
}) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const ok = await onSaveSnapshot({
      title: title.trim(),
      notes: notes.trim()
    });
    if (ok) {
      setTitle('');
      setNotes('');
    }
  }

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>Experiment Snapshots</h2>
      <p style={styles.subtext}>
        Save interesting counterfactual states and edge-case notes to SQLite.
      </p>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          placeholder="Snapshot title (e.g., High HR borderline shift)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={styles.input}
          required
        />
        <textarea
          rows={2}
          placeholder="Optional notes or observations..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={styles.textarea}
        />
        <button type="submit" disabled={saving} style={styles.saveBtn}>
          {saving ? 'Saving...' : 'Save Snapshot'}
        </button>
      </form>

      <div style={styles.list}>
        {snapshots.length === 0 ? (
          <p style={styles.muted}>No snapshots saved yet.</p>
        ) : (
          snapshots.map((snap) => (
            <div key={snap.id} style={styles.snapItem}>
              <div style={styles.snapHeader}>
                <strong>{snap.title}</strong>
                <span style={styles.badge}>{String(snap.method || 'both').toUpperCase()}</span>
              </div>

              <div style={styles.snapMeta}>
                Base: <code>{Number(snap.original_prediction).toFixed(4)}</code> → Perturbed:{' '}
                <code>{Number(snap.perturbed_prediction).toFixed(4)}</code>
              </div>

              {snap.notes && <p style={styles.snapNotes}>{snap.notes}</p>}

              <div style={styles.actions}>
                <button
                  type="button"
                  onClick={() => onOpenExport(snap)}
                  style={styles.exportBtn}
                >
                  Export
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSnapshot(snap.id)}
                  style={styles.deleteBtn}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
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
  heading: {
    margin: 0,
    fontSize: 18,
    color: '#0f172a'
  },
  subtext: {
    margin: '4px 0 12px',
    fontSize: 13,
    color: '#64748b'
  },
  muted: {
    color: '#64748b',
    fontSize: 13
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    marginBottom: 16
  },
  input: {
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    fontSize: 13
  },
  textarea: {
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    fontSize: 13,
    resize: 'vertical'
  },
  saveBtn: {
    padding: '9px 12px',
    borderRadius: 8,
    border: 'none',
    background: '#0f172a',
    color: '#ffffff',
    fontWeight: 600,
    fontSize: 13,
    cursor: 'pointer'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    maxHeight: 340,
    overflowY: 'auto'
  },
  snapItem: {
    padding: 10,
    borderRadius: 10,
    background: '#f8fafc',
    border: '1px solid #e2e8f0'
  },
  snapHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    fontSize: 14,
    color: '#0f172a'
  },
  badge: {
    fontSize: 10,
    fontWeight: 700,
    padding: '2px 6px',
    borderRadius: 999,
    background: '#e2e8f0',
    color: '#334155'
  },
  snapMeta: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4
  },
  snapNotes: {
    fontSize: 12,
    color: '#334155',
    margin: '6px 0 0',
    whiteSpace: 'pre-wrap'
  },
  actions: {
    display: 'flex',
    gap: 8,
    marginTop: 8
  },
  exportBtn: {
    padding: '5px 10px',
    borderRadius: 6,
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#0f172a',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer'
  },
  deleteBtn: {
    padding: '5px 10px',
    borderRadius: 6,
    border: '1px solid #fecaca',
    background: '#fef2f2',
    color: '#b91c1c',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer'
  }
};