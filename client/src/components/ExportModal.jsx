import { useState } from 'react';
import { getSnapshotExportUrl } from '../api/client';

export default function ExportModal({ snapshot, onClose }) {
  const [format, setFormat] = useState('markdown');
  const [copied, setCopied] = useState(false);

  if (!snapshot) return null;

  const downloadUrl = getSnapshotExportUrl(snapshot.id, format);

  const previewText =
    format === 'json'
      ? JSON.stringify(snapshot, null, 2)
      : format === 'csv'
        ? `id,title,method,original_prediction,perturbed_prediction\n"${snapshot.id}","${snapshot.title}","${snapshot.method}",${snapshot.original_prediction},${snapshot.perturbed_prediction}`
        : [
            `# Snapshot Report: ${snapshot.title}`,
            `- **Method:** ${String(snapshot.method || 'both').toUpperCase()}`,
            `- **Original Prediction:** ${snapshot.original_prediction}`,
            `- **Perturbed Prediction:** ${snapshot.perturbed_prediction}`,
            `- **Notes:** ${snapshot.notes || 'None'}`
          ].join('\n');

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(previewText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div style={styles.backdrop} role="dialog" aria-modal="true" aria-label="Export Snapshot">
      <div style={styles.modal}>
        <div style={styles.header}>
          <h3 style={styles.title}>Export Snapshot: {snapshot.title}</h3>
          <button type="button" onClick={onClose} style={styles.closeBtn}>
            ✕
          </button>
        </div>

        <label style={styles.label} htmlFor="export-format-select">
          Choose format
        </label>
        <select
          id="export-format-select"
          value={format}
          onChange={(e) => {
            setFormat(e.target.value);
            setCopied(false);
          }}
          style={styles.select}
        >
          <option value="markdown">Markdown (.md)</option>
          <option value="csv">CSV (.csv)</option>
          <option value="json">JSON (.json)</option>
        </select>

        <pre style={styles.preview}>{previewText}</pre>

        <div style={styles.footer}>
          <button type="button" onClick={handleCopy} style={styles.secondaryBtn}>
            {copied ? 'Copied!' : 'Copy Preview'}
          </button>
          <a
            href={downloadUrl}
            download
            style={styles.primaryLink}
          >
            Download .{format === 'markdown' ? 'md' : format}
          </a>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    zIndex: 50
  },
  modal: {
    width: '100%',
    maxWidth: 540,
    background: '#ffffff',
    borderRadius: 12,
    padding: 20,
    boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12
  },
  title: {
    margin: 0,
    fontSize: 17,
    color: '#0f172a'
  },
  closeBtn: {
    border: 'none',
    background: 'transparent',
    fontSize: 18,
    cursor: 'pointer',
    color: '#475569'
  },
  label: {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    color: '#334155',
    marginBottom: 6
  },
  select: {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    fontSize: 13,
    marginBottom: 12
  },
  preview: {
    background: '#0f172a',
    color: '#e2e8f0',
    padding: 12,
    borderRadius: 8,
    fontSize: 12,
    overflowX: 'auto',
    maxHeight: 220,
    margin: '0 0 14px'
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 10
  },
  secondaryBtn: {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    color: '#0f172a',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer'
  },
  primaryLink: {
    padding: '8px 14px',
    borderRadius: 8,
    background: '#0f172a',
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 600,
    textDecoration: 'none'
  }
};