// Authentication service with API integration and seamless local fallback
const API_BASE_URL = 'http://localhost:8000';
const STORAGE_KEY_USER = 'replate_auth_user';
const STORAGE_KEY_TOKEN = 'replate_auth_token';
const STORAGE_KEY_CUSTOM_USERS = 'replate_registered_users';

export const DEMO_ACCOUNTS = [
  {
    role: 'donor',
    roleLabel: 'Hotel / FnB Donor',
    email: 'kitchen@borobudur.com',
    password: 'password123',
    name: 'Chef Hendra',
    organization_name: 'Hotel Borobudur Jakarta',
    phone: '021111111',
    address: 'Pasar Baru, Jakarta Pusat',
    avatar: '👨‍🍳',
    badge: 'Hotel Donor'
  },
  {
    role: 'shelter',
    roleLabel: 'Shelter / Yayasan',
    email: 'admin@tunasbangsa.org',
    password: 'password123',
    name: 'Bapak Suryo',
    organization_name: 'Panti Asuhan An-Nur',
    phone: '081122223331',
    address: 'Cilandak, Jakarta Selatan',
    requires_halal: true,
    requires_vegetarian: false,
    avatar: '🏠',
    badge: 'Beneficiary'
  },
  {
    role: 'courier',
    roleLabel: 'Kurir / Relawan',
    email: 'courier@replate.id',
    password: 'password123',
    name: 'Rian Pratama',
    organization_name: 'GoSend Logistics Mitra',
    phone: '081298765432',
    address: 'Jakarta Selatan',
    avatar: '🛵',
    badge: 'Courier Partner'
  }
];

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    return raw ? JSON.parse(raw) : null;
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
    // LocalStorage quota or blocked
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
  } catch {
    //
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
    //
  }
}

export async function loginUser(email, password) {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Try Backend API
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password }),
      signal: AbortSignal.timeout(2500)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success' && data.user) {
        setStoredSession(data.user, data.token);
        return { success: true, user: data.user, token: data.token };
      }
    } else {
      const errData = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 400) {
        return { success: false, message: errData.detail || 'Email atau password salah.' };
      }
    }
  } catch {
    // Network / backend offline fallback
  }

  // 2. Offline / Local fallback
  // Check demo accounts
  const demoMatch = DEMO_ACCOUNTS.find(
    acc => acc.email.toLowerCase() === cleanEmail && acc.password === password
  );
  if (demoMatch) {
    const user = {
      id: `demo-${demoMatch.role}`,
      email: demoMatch.email,
      name: demoMatch.name,
      organization_name: demoMatch.organization_name,
      role: demoMatch.role,
      phone: demoMatch.phone,
      address: demoMatch.address,
      requires_halal: demoMatch.requires_halal || false,
      requires_vegetarian: demoMatch.requires_vegetarian || false
    };
    const token = `replate_demo_token_${Date.now()}`;
    setStoredSession(user, token);
    return { success: true, user, token, fallback: true };
  }

  // Check custom registered users
  const localUsers = getLocalUsers();
  const customMatch = localUsers.find(
    u => u.email.toLowerCase() === cleanEmail && u.password === password
  );
  if (customMatch) {
    const { password: _, ...userSafe } = customMatch;
    const token = `replate_local_token_${Date.now()}`;
    setStoredSession(userSafe, token);
    return { success: true, user: userSafe, token, fallback: true };
  }

  return { success: false, message: 'Email atau password tidak terdaftar.' };
}

export async function signupUser(userData) {
  const cleanEmail = userData.email.trim().toLowerCase();

  // 1. Try Backend API
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: userData.name,
        email: cleanEmail,
        password: userData.password,
        role: userData.role,
        organization_name: userData.organization_name || userData.name,
        phone: userData.phone || '',
        address: userData.address || '',
        requires_halal: !!userData.requires_halal,
        requires_vegetarian: !!userData.requires_vegetarian
      }),
      signal: AbortSignal.timeout(2500)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success' && data.user) {
        setStoredSession(data.user, data.token);
        return { success: true, user: data.user, token: data.token };
      }
    } else {
      const errData = await res.json().catch(() => ({}));
      return { success: false, message: errData.detail || 'Registrasi gagal di server.' };
    }
  } catch {
    // Backend offline fallback
  }

  // 2. Offline / Local Fallback
  // Check demo collision
  if (DEMO_ACCOUNTS.some(d => d.email.toLowerCase() === cleanEmail)) {
    return { success: false, message: 'Email ini sudah terdaftar sebagai akun demo.' };
  }

  const existingLocal = getLocalUsers();
  if (existingLocal.some(u => u.email.toLowerCase() === cleanEmail)) {
    return { success: false, message: 'Email sudah terdaftar.' };
  }

  const newUser = {
    id: `local-user-${Date.now()}`,
    name: userData.name.trim(),
    email: cleanEmail,
    role: userData.role || 'donor',
    organization_name: userData.organization_name || userData.name.trim(),
    phone: userData.phone || '',
    address: userData.address || '',
    requires_halal: !!userData.requires_halal,
    requires_vegetarian: !!userData.requires_vegetarian
  };

  saveLocalUser({ ...newUser, password: userData.password });
  const token = `replate_local_token_${Date.now()}`;
  setStoredSession(newUser, token);

  return { success: true, user: newUser, token, fallback: true };
}
