function toMarkdown(snapshot) {
  const features =
    typeof snapshot.perturbed_features_json === 'string'
      ? JSON.parse(snapshot.perturbed_features_json)
      : snapshot.perturbed_features_json || {};

  const featureLines = Object.entries(features)
    .map(([k, v]) => `- **${k}:** ${v}`)
    .join('\n');

  return [
    `# Snapshot Report: ${snapshot.title}`,
    `- **ID:** ${snapshot.id}`,
    `- **Method:** ${snapshot.method.toUpperCase()}`,
    `- **Original Prediction:** ${snapshot.original_prediction}`,
    `- **Perturbed Prediction:** ${snapshot.perturbed_prediction}`,
    `- **Created At:** ${snapshot.created_at || 'N/A'}`,
    '',
    '## Perturbed Features',
    featureLines || '_None_',
    '',
    '## Researcher Notes',
    snapshot.notes || '_No notes recorded._'
  ].join('\n');
}

function toCsv(snapshot) {
  const featuresStr =
    typeof snapshot.perturbed_features_json === 'string'
      ? snapshot.perturbed_features_json
      : JSON.stringify(snapshot.perturbed_features_json || {});

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const headers = [
    'id',
    'title',
    'method',
    'original_prediction',
    'perturbed_prediction',
    'perturbed_features_json',
    'notes',
    'created_at'
  ];

  const row = [
    snapshot.id,
    snapshot.title,
    snapshot.method,
    snapshot.original_prediction,
    snapshot.perturbed_prediction,
    featuresStr,
    snapshot.notes,
    snapshot.created_at || ''
  ];

  return `${headers.map(escapeCsv).join(',')}\n${row.map(escapeCsv).join(',')}`;
}

function formatSnapshotReport(snapshot, format = 'json') {
  if (format === 'markdown' || format === 'md') {
    return {
      contentType: 'text/markdown; charset=utf-8',
      filename: `${snapshot.id}.md`,
      body: toMarkdown(snapshot)
    };
  }

  if (format === 'csv') {
    return {
      contentType: 'text/csv; charset=utf-8',
      filename: `${snapshot.id}.csv`,
      body: toCsv(snapshot)
    };
  }

  return {
    contentType: 'application/json; charset=utf-8',
    filename: `${snapshot.id}.json`,
    body: JSON.stringify(snapshot, null, 2)
  };
}

module.exports = { formatSnapshotReport };