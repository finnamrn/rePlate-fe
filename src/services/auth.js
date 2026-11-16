// Authentication service aligned with FastAPI (/api/auth/login & /api/auth/signup)
// with graceful offline fallback when FastAPI is not running.

const API_BASE_URL = 'http://localhost:8000';
const STORAGE_KEY_USER = 'replate_auth_user';
const STORAGE_KEY_TOKEN = 'replate_auth_token';
const STORAGE_KEY_CUSTOM_USERS = 'replate_registered_users';

export const DEMO_ACCOUNTS = [
  {
    id: 'd0000000-0000-0000-0000-000000000001',
    role: 'Donor',
    roleLabel: 'Hotel / FnB Donor',
    email: 'kitchen@borobudur.com',
    password: 'password123',
    name: 'Chef Hendra',
    organization_name: 'Hotel Borobudur Jakarta',
    phone: '021111111',
    address: 'Pasar Baru, Jakarta Pusat',
    latitude: -6.1690,
    longitude: 106.8361
  },
  {
    id: 'b0000000-0000-0000-0000-000000000001',
    role: 'Beneficiary',
    roleLabel: 'Shelter / Yayasan',
    email: 'admin@tunasbangsa.org',
    password: 'password123',
    name: 'Bapak Suryo',
    organization_name: 'Panti Asuhan An-Nur',
    phone: '081122223331',
    address: 'Cilandak, Jakarta Selatan',
    latitude: -6.2915,
    longitude: 106.7972,
    requires_halal: true,
    requires_vegetarian: false,
    max_capacity_servings: 50,
    operating_hours: '08:00 - 20:00'
  },
  {
    id: 'c0000000-0000-0000-0000-000000000001',
    role: 'Courier',
    roleLabel: 'Kurir / Relawan',
    email: 'courier@replate.id',
    password: 'password123',
    name: 'Dimas Wicaksono',
    organization_name: 'rePlate Logistics Fleet',
    phone: '081298765432',
    address: 'Jakarta Selatan'
  }
];

export function normalizeCanonicalRole(rawRole) {
  const val = (rawRole || '').trim().toLowerCase();
  if (val.includes('donor') || val.includes('hotel') || val.includes('fnb')) return 'Donor';
  if (val.includes('beneficiary') || val.includes('shelter') || val.includes('yayasan') || val.includes('panti')) return 'Beneficiary';
  if (val.includes('courier') || val.includes('kurir') || val.includes('driver')) return 'Courier';
  return 'Donor';
}

function normalizeUserPayload(apiData, fallbackMeta = {}) {
  const account = apiData.user || {};
  const profile = apiData.profile || {};
  const role = normalizeCanonicalRole(apiData.role || account.user_role || fallbackMeta.role);
  const fullName = account.full_name || account.name || fallbackMeta.name || (account.email || '').split('@')[0];

  return {
    id: account.id || fallbackMeta.id || `user-${Date.now()}`,
    email: account.email || fallbackMeta.email || '',
    phone: account.phone || fallbackMeta.phone || '',
    name: fullName,
    full_name: fullName,
    role,
    user_role: role,
    organization_name: profile.organization_name || fallbackMeta.organization_name || fullName,
    address: profile.address || fallbackMeta.address || 'Jakarta',
    latitude: profile.latitude ?? fallbackMeta.latitude ?? null,
    longitude: profile.longitude ?? fallbackMeta.longitude ?? null,
    requires_halal: fallbackMeta.requires_halal ?? true,
    requires_vegetarian: fallbackMeta.requires_vegetarian ?? false,
    max_capacity_servings: fallbackMeta.max_capacity_servings ?? 50,
    operating_hours: fallbackMeta.operating_hours ?? '08:00 - 20:00'
  };
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.role) {
      parsed.role = normalizeCanonicalRole(parsed.role);
      parsed.user_role = parsed.role;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getStoredToken() {
  return localStorage.getItem(STORAGE_KEY_TOKEN) || null;
}

export function setStoredSession(user, token) {
  try {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    if (token) localStorage.setItem(STORAGE_KEY_TOKEN, token);
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
  } catch {
    // Ignore storage errors
  }
}

function getLocalUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_USERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalUser(user) {
  try {
    const users = getLocalUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEY_CUSTOM_USERS, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

export async function loginUser(email, password) {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Try FastAPI Backend (/api/auth/login)
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password }),
      signal: AbortSignal.timeout(4000)
    });

    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success' && data.user) {
        const normalizedUser = normalizeUserPayload(data, { email: cleanEmail });
        const token = data.access_token || data.token || null;
        setStoredSession(normalizedUser, token);
        return { success: true, user: normalizedUser, token };
      }
    } else {
      const errData = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 400 || res.status === 403) {
        return { success: false, message: errData.detail || 'Email atau password salah.' };
      }
    }
  } catch {
    // Backend unreachable -> fall back to local/demo session
  }

  // 2. Offline / Local Fallback
  const demoMatch = DEMO_ACCOUNTS.find(
    acc => acc.email.toLowerCase() === cleanEmail && acc.password === password
  );
  if (demoMatch) {
    const { password: _, ...userSafe } = demoMatch;
    const normalized = normalizeUserPayload({ user: userSafe, role: demoMatch.role }, userSafe);
    const token = `replate_demo_token_${Date.now()}`;
    setStoredSession(normalized, token);
    return { success: true, user: normalized, token, fallback: true };
  }

  const localUsers = getLocalUsers();
  const customMatch = localUsers.find(
    u => u.email.toLowerCase() === cleanEmail && u.password === password
  );
  if (customMatch) {
    const { password: _, ...userSafe } = customMatch;
    const normalized = normalizeUserPayload({ user: userSafe, role: userSafe.role }, userSafe);
    const token = `replate_local_token_${Date.now()}`;
    setStoredSession(normalized, token);
    return { success: true, user: normalized, token, fallback: true };
  }

  return { success: false, message: 'Email atau password tidak terdaftar.' };
}

export async function signupUser(userData) {
  const cleanEmail = userData.email.trim().toLowerCase();
  const canonicalRole = normalizeCanonicalRole(userData.role || userData.user_role);

  // 1. Try FastAPI Backend (/api/auth/signup)
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: userData.name.trim(),
        email: cleanEmail,
        password: userData.password,
        user_role: canonicalRole,
        organization_name: (userData.organization_name || userData.name).trim(),
        phone: userData.phone || '',
        address: userData.address || 'Jakarta'
      }),
      signal: AbortSignal.timeout(4000)
    });

    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success' && data.user) {
        const normalizedUser = normalizeUserPayload(data, {
          email: cleanEmail,
          name: userData.name.trim(),
          role: canonicalRole,
          organization_name: (userData.organization_name || userData.name).trim(),
          address: userData.address || 'Jakarta',
          phone: userData.phone || ''
        });
        const token = data.access_token || data.token || null;
        setStoredSession(normalizedUser, token);
        return { success: true, user: normalizedUser, token };
      }
    } else {
      const errData = await res.json().catch(() => ({}));
      return { success: false, message: errData.detail || 'Registrasi gagal di server.' };
    }
  } catch {
    // Backend offline fallback
  }

  // 2. Offline / Local Fallback
  if (DEMO_ACCOUNTS.some(d => d.email.toLowerCase() === cleanEmail)) {
    return { success: false, message: 'Email ini sudah terdaftar sebagai akun demo.' };
  }

  const existingLocal = getLocalUsers();
  if (existingLocal.some(u => u.email.toLowerCase() === cleanEmail)) {
    return { success: false, message: 'Email sudah terdaftar.' };
  }

  const newUser = normalizeUserPayload(
    {
      user: {
        id: `local-user-${Date.now()}`,
        full_name: userData.name.trim(),
        email: cleanEmail,
        user_role: canonicalRole,
        phone: userData.phone || ''
      },
      profile: {
        organization_name: (userData.organization_name || userData.name).trim(),
        address: userData.address || 'Jakarta'
      },
      role: canonicalRole
    },
    { role: canonicalRole }
  );

  saveLocalUser({ ...newUser, password: userData.password });
  const token = `replate_local_token_${Date.now()}`;
  setStoredSession(newUser, token);

  return { success: true, user: newUser, token, fallback: true };
}