// API Service connecting to FastAPI backend (http://localhost:8000)
// With graceful fallback to local state if backend is offline.

const API_BASE_URL = 'http://localhost:8000';

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/`, { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      const data = await res.json();
      return { online: true, message: data.message || 'Connected to FastAPI' };
    }
  } catch (e) {
    // Backend not reachable
  }
  return { online: false, message: 'Local Simulation Mode' };
}

export async function fetchListingsFromBackend() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/listings`, { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
        return json.data;
      }
    }
  } catch (e) {
    // Fallback
  }
  return null;
}

export async function fetchBeneficiariesFromBackend() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/beneficiaries`, { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
        return json.data;
      }
    }
  } catch (e) {
    // Fallback
  }
  return null;
}
