function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function computePerturbation({
  basePrediction,
  baseFeatures = {},
  modifiedFeatures = {},
  shapValues = {},
  limeValues = {}
}) {
  let deltaScore = 0;
  const attributionShifts = {};

  for (const [key, newVal] of Object.entries(modifiedFeatures)) {
    const oldVal = Number(baseFeatures[key] ?? 0);
    const updatedVal = Number(newVal);
    const diff = updatedVal - oldVal;

    const baseShap = Number(shapValues[key] ?? 0.05);
    const baseLime = Number(limeValues[key] ?? 0.05);

    const shift = diff * baseShap * 0.02;
    deltaScore += shift;

    attributionShifts[key] = {
      oldValue: oldVal,
      newValue: updatedVal,
      shapDelta: Number(shift.toFixed(4)),
      limeDelta: Number((shift * 0.9).toFixed(4)),
      shapCurrent: Number((baseShap + shift).toFixed(4)),
      limeCurrent: Number((baseLime + shift * 0.9).toFixed(4))
    };
  }

  const perturbedPrediction = Number(clamp(Number(basePrediction) + deltaScore, 0, 1).toFixed(4));

  return {
    originalPrediction: Number(basePrediction),
    perturbedPrediction,
    deltaPrediction: Number((perturbedPrediction - Number(basePrediction)).toFixed(4)),
    attributionShifts
  };
}

module.exports = { computePerturbation };