const STORAGE_USER_KEY = 'replate_current_user';
const STORAGE_TOKEN_KEY = 'replate_access_token';
const STORAGE_REGISTRY_KEY = 'replate_registered_users';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const DEMO_ACCOUNTS = [];

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export function normalizeCanonicalRole(rawRole) {
  const val = String(rawRole || '').trim().toLowerCase();
  if (val === 'admin') return 'Admin';
  if (val === 'beneficiary' || val === 'shelter') return 'Beneficiary';
  if (val === 'courier' || val === 'driver') return 'Courier';
  return 'Donor';
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.id) return null;
    const role = normalizeCanonicalRole(parsed.role || parsed.user_role);
    return { ...parsed, role, user_role: role };
  } catch {
    return null;
  }
}

export function getStoredToken() {
  return localStorage.getItem(STORAGE_TOKEN_KEY);
}

export function setStoredSession(user, token) {
  const role = normalizeCanonicalRole(user.role || user.user_role);
  const normalizedUser = { ...user, role, user_role: role };
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(normalizedUser));
  if (token) localStorage.setItem(STORAGE_TOKEN_KEY, token);
  return normalizedUser;
}

export function clearStoredSession() {
  localStorage.removeItem(STORAGE_USER_KEY);
  localStorage.removeItem(STORAGE_TOKEN_KEY);
}

function getLocalRegistry() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_REGISTRY_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveToLocalRegistry(user) {
  const existing = getLocalRegistry().filter(u => u.email !== user.email);
  localStorage.setItem(STORAGE_REGISTRY_KEY, JSON.stringify([...existing, user]));
}

export async function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  // Built-in Admin audit credential
  if (cleanEmail === 'admin@replate.id' && password === 'admin123') {
    const adminUser = setStoredSession(
      {
        id: '00000000-0000-0000-0000-000000000999',
        profile_id: '00000000-0000-0000-0000-000000000999',
        name: 'rePlate System Admin',
        email: 'admin@replate.id',
        role: 'Admin',
        organization_name: 'rePlate Operations Command',
        address: 'Universitas Indonesia, Depok'
      },
      'token-admin-root'
    );
    return { success: true, user: adminUser, source: 'local' };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const rawUser = data.user || data;
      const rawProfile = data.profile || data.user_profile || (data.data && data.data.profile) || {};
      const localUsers = getLocalRegistry();
      const localMatched = localUsers.find(u => u.email?.toLowerCase() === cleanEmail || u.id === rawUser.id);

      const role = normalizeCanonicalRole(rawUser.role || rawUser.user_role || data.role);

      const resolvedOrgName =
        rawProfile.organization_name ||
        rawUser.organization_name ||
        localMatched?.organization_name ||
        (role === 'Beneficiary' ? 'Panti Asuhan' : (role === 'Donor' ? 'Hotel Donor' : (rawUser.full_name || rawUser.name || cleanEmail)));

      const resolvedAddress =
        rawProfile.address ||
        rawUser.address ||
        localMatched?.address ||
        '';

      const resolvedLat = rawProfile.latitude ?? rawUser.latitude ?? localMatched?.latitude ?? null;
      const resolvedLng = rawProfile.longitude ?? rawUser.longitude ?? localMatched?.longitude ?? null;
      const resolvedPhone = rawUser.phone || rawProfile.phone || localMatched?.phone || '';

      const userObj = {
        id: rawUser.id,
        profile_id: data.profile_id || rawProfile.id || rawUser.id,
        name: rawUser.full_name || rawUser.name || localMatched?.name || cleanEmail.split('@')[0],
        email: rawUser.email || cleanEmail,
        role,
        organization_name: resolvedOrgName,
        address: resolvedAddress,
        phone: resolvedPhone,
        latitude: resolvedLat,
        longitude: resolvedLng
      };
      const saved = setStoredSession(userObj, data.access_token || `token-${userObj.id}`);
      saveToLocalRegistry({ ...saved, password });
      return { success: true, user: saved, source: 'backend' };
    }

    return {
      success: false,
      error: data.detail || data.message || `Login gagal (HTTP ${res.status}). Periksa kembali email dan password.`
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        success: false,
        error: 'Koneksi ke server timeout (15 detik). Silakan periksa jaringan Anda dan coba lagi.'
      };
    }
    return {
      success: false,
      error: err?.message || 'Gagal terhubung ke server. Periksa koneksi internet Anda.'
    };
  }
}

export async function signupUser({
  name,
  email,
  password,
  role,
  organization_name,
  address,
  phone,
  latitude,
  longitude
}) {
  const cleanEmail = email.trim().toLowerCase();
  const canonicalRole = normalizeCanonicalRole(role);

  if (canonicalRole === 'Admin') {
    return { success: false, error: 'Admin accounts cannot be created via public signup.' };
  }

  const orgName = (organization_name || '').trim() || name.trim();

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: name.trim(),
        email: cleanEmail,
        password,
        role: canonicalRole,
        organization_name: orgName,
        address: address.trim(),
        phone: phone.trim(),
        latitude,
        longitude
      })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const rawUser = data.user || data;
      const rawProfile = data.profile || data.user_profile || (data.data && data.data.profile) || {};
      const userObj = {
        id: rawUser.id,
        profile_id: data.profile_id || rawProfile.id || rawUser.id,
        name: rawUser.full_name || rawUser.name || name.trim(),
        email: cleanEmail,
        role: canonicalRole,
        organization_name: rawProfile.organization_name || rawUser.organization_name || orgName,
        address: rawProfile.address || rawUser.address || address.trim(),
        phone: rawUser.phone || rawProfile.phone || phone.trim(),
        latitude: rawProfile.latitude ?? rawUser.latitude ?? latitude,
        longitude: rawProfile.longitude ?? rawUser.longitude ?? longitude
      };
      const saved = setStoredSession(userObj, data.access_token || `token-${userObj.id}`);
      saveToLocalRegistry({ ...saved, password });
      return { success: true, user: saved, source: 'backend' };
    }

    return {
      success: false,
      error: data.detail || data.message || `Pendaftaran gagal (HTTP ${res.status}).`
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        success: false,
        error: 'Koneksi ke server timeout (15 detik). Pendaftaran gagal, silakan coba lagi.'
      };
    }
    return {
      success: false,
      error: err?.message || 'Gagal terhubung ke server untuk mendaftar.'
    };
  }
}