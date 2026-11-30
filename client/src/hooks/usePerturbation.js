import { useState, useEffect, useCallback } from 'react';
import { runPerturbation } from '../api/client';

export function usePerturbation({ experimentId, instance, method = 'both' }) {
  const [modifiedFeatures, setModifiedFeatures] = useState({});
  const [perturbationResult, setPerturbationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!instance) {
      setModifiedFeatures({});
      setPerturbationResult(null);
      return;
    }

    const initial = { ...(instance.baseFeatures || {}) };
    setModifiedFeatures(initial);
    setPerturbationResult({
      originalPrediction: instance.basePrediction,
      perturbedPrediction: instance.basePrediction,
      deltaPrediction: 0,
      attributionShifts: {}
    });
    setError(null);
  }, [instance]);

  const recalculate = useCallback(
    async (nextFeatures) => {
      if (!experimentId || !instance) return;
      setLoading(true);
      setError(null);
      try {
        const data = await runPerturbation({
          experimentId,
          instanceId: instance.id,
          method,
          modifiedFeatures: nextFeatures
        });
        setPerturbationResult(data);
      } catch (err) {
        setError(err.message || 'Failed to compute perturbation');
      } finally {
        setLoading(false);
      }
    },
    [experimentId, instance, method]
  );

  const updateFeature = useCallback(
    (featureKey, value) => {
      const numericValue = Number(value);
      setModifiedFeatures((prev) => {
        const updated = { ...prev, [featureKey]: numericValue };
        recalculate(updated);
        return updated;
      });
    },
    [recalculate]
  );

  const resetFeatures = useCallback(() => {
    if (!instance) return;
    const base = { ...(instance.baseFeatures || {}) };
    setModifiedFeatures(base);
    recalculate(base);
  }, [instance, recalculate]);

  return {
    modifiedFeatures,
    perturbationResult,
    loading,
    error,
    updateFeature,
    resetFeatures
  };
}