import { useEffect, useState, useCallback } from 'react';
import {
  getExperiments,
  getExperimentById,
  getSnapshots,
  createSnapshot,
  deleteSnapshot
} from '../api/client';
import { usePerturbation } from '../hooks/usePerturbation';
import CounterfactualSandbox from '../components/CounterfactualSandbox';
import AttributionInspector from '../components/AttributionInspector';
import SnapshotDrawer from '../components/SnapshotDrawer';
import ExportModal from '../components/ExportModal';

export default function WorkbenchPage() {
  const [experiments, setExperiments] = useState([]);
  const [selectedExperimentId, setSelectedExperimentId] = useState('');
  const [detail, setDetail] = useState(null);
  const [selectedInstanceId, setSelectedInstanceId] = useState('');
  const [method, setMethod] = useState('both');
  const [snapshots, setSnapshots] = useState([]);
  const [exportTarget, setExportTarget] = useState(null);

  const [pageError, setPageError] = useState(null);
  const [savingSnapshot, setSavingSnapshot] = useState(false);

  const instances = detail?.instances || [];
  const features = detail?.features || [];
  const selectedInstance =
    instances.find((item) => item.id === selectedInstanceId) || instances[0] || null;

  const {
    modifiedFeatures,
    perturbationResult,
    loading: perturbing,
    error: perturbationError,
    updateFeature,
    resetFeatures
  } = usePerturbation({
    experimentId: selectedExperimentId,
    instance: selectedInstance,
    method
  });

  const loadSnapshots = useCallback(async () => {
    try {
      const data = await getSnapshots();
      setSnapshots(data.snapshots || []);
    } catch (err) {
      setPageError(err.message || 'Failed to load snapshots');
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        setPageError(null);
        const [expData, snapData] = await Promise.all([
          getExperiments(),
          getSnapshots()
        ]);
        if (!active) return;

        const list = expData.experiments || [];
        setExperiments(list);
        setSnapshots(snapData.snapshots || []);

        if (list.length > 0) {
          setSelectedExperimentId(list[0].id);
        }
      } catch (err) {
        if (!active) return;
        setPageError(
          err.message || 'Could not connect to backend API on http://localhost:4000'
        );
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedExperimentId) return;
    let active = true;
    async function loadDetail() {
      try {
        setPageError(null);
        const data = await getExperimentById(selectedExperimentId);
        if (!active) return;

        setDetail(data);
        const firstInst = data.instances?.[0];
        setSelectedInstanceId(firstInst ? firstInst.id : '');
      } catch (err) {
        if (!active) return;
        setPageError(err.message || 'Failed to load experiment details');
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [selectedExperimentId]);

  async function handleSaveSnapshot({ title, notes }) {
    if (!selectedExperimentId || !selectedInstance) return false;
    setSavingSnapshot(true);
    setPageError(null);
    try {
      const originalPrediction = Number(
        perturbationResult?.originalPrediction ?? selectedInstance.basePrediction ?? 0
      );
      const perturbedPrediction = Number(
        perturbationResult?.perturbedPrediction ?? selectedInstance.basePrediction ?? 0
      );

      await createSnapshot({
        experimentId: selectedExperimentId,
        instanceId: selectedInstance.id,
        title,
        notes,
        method,
        perturbedFeatures: modifiedFeatures,
        originalPrediction,
        perturbedPrediction
      });

      await loadSnapshots();
      return true;
    } catch (err) {
      setPageError(err.message || 'Failed to save snapshot');
      return false;
    } finally {
      setSavingSnapshot(false);
    }
  }

  async function handleDeleteSnapshot(snapshotId) {
    try {
      setPageError(null);
      await deleteSnapshot(snapshotId);
      setSnapshots((prev) => prev.filter((item) => item.id !== snapshotId));
    } catch (err) {
      setPageError(err.message || 'Failed to delete snapshot');
    }
  }

  return (
    <div style={styles.page}>
      <header style={styles.topbar}>
        <div>
          <h1 style={styles.title}>PaperTrail XAI</h1>
          <p style={styles.subtitle}>
            Interactive SHAP & LIME Attribution + Counterfactual "What-If" Workbench
          </p>
        </div>

        <div style={styles.selectors}>
          <div style={styles.selectGroup}>
            <label htmlFor="exp-select" style={styles.selectLabel}>
              Experiment
            </label>
            <select
              id="exp-select"
              value={selectedExperimentId}
              onChange={(e) => setSelectedExperimentId(e.target.value)}
              style={styles.select}
            >
              {experiments.map((exp) => (
                <option key={exp.id} value={exp.id}>
                  {exp.name}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.selectGroup}>
            <label htmlFor="inst-select" style={styles.selectLabel}>
              Sample Instance
            </label>
            <select
              id="inst-select"
              value={selectedInstance?.id || ''}
              onChange={(e) => setSelectedInstanceId(e.target.value)}
              style={styles.select}
            >
              {instances.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {(pageError || perturbationError) && (
        <div style={styles.errorBanner} role="alert">
          {pageError || perturbationError}
        </div>
      )}

      <main style={styles.grid}>
        <div style={styles.leftCol}>
          <CounterfactualSandbox
            features={features}
            baseFeatures={selectedInstance?.baseFeatures || {}}
            modifiedFeatures={modifiedFeatures}
            onChangeFeature={updateFeature}
            onReset={resetFeatures}
            loading={perturbing}
          />
        </div>

        <div style={styles.middleCol}>
          <AttributionInspector
            targetName={detail?.experiment?.target_name || 'Prediction Score'}
            instance={selectedInstance}
            features={features}
            perturbationResult={perturbationResult}
            method={method}
            onMethodChange={setMethod}
            loading={perturbing}
          />
        </div>

        <div style={styles.rightCol}>
          <SnapshotDrawer
            snapshots={snapshots}
            onSaveSnapshot={handleSaveSnapshot}
            onDeleteSnapshot={handleDeleteSnapshot}
            onOpenExport={(snap) => setExportTarget(snap)}
            saving={savingSnapshot}
          />
        </div>
      </main>

      <ExportModal
        snapshot={exportTarget}
        onClose={() => setExportTarget(null)}
      />
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f1f5f9',
    padding: 20,
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
  },
  topbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: '16px 20px',
    marginBottom: 18,
    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)'
  },
  title: {
    margin: 0,
    fontSize: 24,
    color: '#0f172a'
  },
  subtitle: {
    margin: '4px 0 0',
    fontSize: 13,
    color: '#64748b'
  },
  selectors: {
    display: 'flex',
    gap: 12,
    flexWrap: 'wrap'
  },
  selectGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4
  },
  selectLabel: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    color: '#64748b'
  },
  select: {
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    color: '#0f172a',
    fontSize: 13
  },
  errorBanner: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    padding: '10px 14px',
    borderRadius: 10,
    marginBottom: 16,
    fontSize: 13,
    fontWeight: 500
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: 18,
    alignItems: 'start'
  },
  leftCol: {},
  middleCol: {},
  rightCol: {}
};