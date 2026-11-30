// API Service connecting to FastAPI backend (http://localhost:8000)
// Includes Authorization Bearer token handling and graceful offline fallback.

import { getStoredToken } from './auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

function getAuthHeaders(extra = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...extra
  };
  if (token && !token.startsWith('replate_demo_token_') && !token.startsWith('replate_local_token_')) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      const data = await res.json();
      return { online: true, message: data.message || 'Connected to FastAPI' };
    }
  } catch {
    // Offline
  }
  return { online: false, message: 'Local Simulation Mode' };
}

export async function fetchListingsFromBackend() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/listings/`, {
      headers: getAuthHeaders(),
      signal: AbortSignal.timeout(12000)
    });
    if (res.ok) {
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data)) {
        return json.data;
      }
    }
  } catch {
    // Fallback
  }
  return null;
}

export async function createListingOnBackend(listingPayload) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/listings/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(listingPayload),
      signal: AbortSignal.timeout(25000)
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.status === 'success') {
      return { success: true, data: json.data?.[0] || null, agent_matching: json.agent_matching || null };
    }
    return { success: false, offline: false, message: json.detail || json.message || 'Gagal menyimpan listing ke server.' };
  } catch {
    return { success: false, offline: true };
  }
}

export async function fetchBeneficiariesFromBackend() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/beneficiaries/`, {
      headers: getAuthHeaders(),
      signal: AbortSignal.timeout(12000)
    });
    if (res.ok) {
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data)) {
        return json.data;
      }
    }
  } catch {
    // Fallback
  }
  return null;
}

export async function fetchUserProfileFromBackend(userId) {
  if (!userId) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
      headers: getAuthHeaders(),
      signal: AbortSignal.timeout(12000)
    });
    if (res.ok) {
      const json = await res.json();
      if (json.status === 'success' && json.data) {
        return json.data.profile || json.data.account || json.data;
      }
    }
  } catch {
    // Offline
  }
  return null;
}

export async function saveBeneficiaryConstraintsOnBackend(constraintPayload) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/beneficiaries/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(constraintPayload),
      signal: AbortSignal.timeout(4000)
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.status === 'success') {
      return { success: true, data: json.data };
    }
    return { success: false, message: json.detail || 'Gagal menyimpan aturan shelter.' };
  } catch {
    return { success: false, offline: true };
  }
}

export async function fetchDeliveriesFromBackend() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/deliveries/`, {
      headers: getAuthHeaders(),
      signal: AbortSignal.timeout(12000)
    });
    if (res.ok) {
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data)) {
        return json.data;
      }
    }
  } catch {
    // Fallback
  }
  return null;
}

export async function fetchDeliveryRouteFromBackend(deliveryId) {
  if (!deliveryId) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/deliveries/${deliveryId}/route`, {
      headers: getAuthHeaders(),
      signal: AbortSignal.timeout(5000)
    });
    if (res.ok) {
      const json = await res.json();
      if (json.status === 'success') {
        return json;
      }
    }
  } catch {
    // Fallback
  }
  return null;
}

export async function updateDeliveryStatusOnBackend(deliveryId, deliveryStatus, courierId = null) {
  if (!deliveryId) return { success: false, offline: true };
  try {
    const res = await fetch(`${API_BASE_URL}/api/deliveries/${deliveryId}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        delivery_status: deliveryStatus,
        ...(courierId ? { courier_id: courierId } : {})
      }),
      signal: AbortSignal.timeout(4000)
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.status === 'success') {
      return { success: true, data: json.data };
    }
    return { success: false, message: json.detail || 'Gagal memperbarui status pengiriman.' };
  } catch {
    return { success: false, offline: true };
  }
}

export async function createImpactLogOnBackend(impactPayload) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/impact/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(impactPayload),
      signal: AbortSignal.timeout(4000)
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.status === 'success') {
      return { success: true, data: json.data };
    }
    return { success: false, message: json.detail || 'Gagal mencatat impact log.' };
  } catch {
    return { success: false, offline: true };
  }
}