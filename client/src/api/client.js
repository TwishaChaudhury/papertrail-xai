const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const contentType = response.headers.get('content-type') || '';
  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    if (contentType.includes('application/json')) {
      const errData = await response.json().catch(() => null);
      if (errData?.error) errorMessage = errData.error;
    }
    throw new Error(errorMessage);
  }

  if (contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

export function getHealth() {
  return request('/health');
}

export function getExperiments() {
  return request('/experiments');
}

export function getExperimentById(experimentId) {
  return request(`/experiments/${encodeURIComponent(experimentId)}`);
}

export function runPerturbation(payload) {
  return request('/explanations/perturbation', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function getSnapshots() {
  return request('/snapshots');
}

export function createSnapshot(payload) {
  return request('/snapshots', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function deleteSnapshot(snapshotId) {
  return request(`/snapshots/${encodeURIComponent(snapshotId)}`, {
    method: 'DELETE'
  });
}

export function getSnapshotExportUrl(snapshotId, format = 'markdown') {
  return `${API_BASE_URL}/snapshots/${encodeURIComponent(snapshotId)}/export?format=${encodeURIComponent(format)}`;
}