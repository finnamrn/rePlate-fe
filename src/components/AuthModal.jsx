import React, { useState, useEffect } from 'react';
import { 
  X, 
  Lock, 
  Mail, 
  User, 
  Building2, 
  MapPin,
  Eye, 
  EyeOff, 
  AlertCircle 
} from 'lucide-react';
import { loginUser, signupUser, DEMO_ACCOUNTS } from '../services/auth';

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onAuthSuccess, 
  initialMode = 'login',
  initialRole = 'Donor',
  blocking = false
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign Up Form State (uses backend canonical roles: Donor | Beneficiary | Courier)
  const [signupRole, setSignupRole] = useState(initialRole);
  const [signupName, setSignupName] = useState('');
  const [signupOrg, setSignupOrg] = useState('');
  const [signupAddress, setSignupAddress] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!loginEmail.trim() || !loginPassword) {
      setErrorMsg('Harap masukkan email dan kata sandi.');
      return;
    }

    setIsLoading(true);
    const res = await loginUser(loginEmail, loginPassword);
    setIsLoading(false);

    if (res.success) {
      if (onAuthSuccess) onAuthSuccess(res.user);
      if (!blocking && onClose) onClose();
    } else {
      setErrorMsg(res.message || 'Email atau password salah.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!signupName.trim() || !signupEmail.trim() || !signupPassword) {
      setErrorMsg('Mohon lengkapi semua kolom wajib.');
      return;
    }

    if (signupPassword.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setIsLoading(true);
    const res = await signupUser({
      name: signupName,
      email: signupEmail,
      password: signupPassword,
      role: signupRole,
      organization_name: signupOrg || signupName,
      address: signupAddress || 'Jakarta'
    });
    setIsLoading(false);

    if (res.success) {
      if (onAuthSuccess) onAuthSuccess(res.user);
      if (!blocking && onClose) onClose();
    } else {
      setErrorMsg(res.message || 'Pendaftaran gagal. Silakan coba lagi.');
    }
  };

  const fillDemoAccount = (acc) => {
    setMode('login');
    setLoginEmail(acc.email);
    setLoginPassword(acc.password);
    setErrorMsg('');
  };

  const cardContent = (
    <div 
      style={{ 
        maxWidth: '440px', 
        width: '100%', 
        backgroundColor: '#FFFFFF',
        borderRadius: '10px',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-overlay)',
        padding: '26px',
        position: 'relative'
      }}
      onClick={e => e.stopPropagation()}
    >
      {/* Close Button (hidden if blocking auth gate) */}
      {!blocking && (
        <button
          onClick={onClose}
          aria-label="Tutup"
          style={{ 
            position: 'absolute', 
            top: '16px', 
            right: '16px', 
            padding: '4px', 
            borderRadius: '4px', 
            color: 'var(--text-muted)',
            background: 'none',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <X style={{ width: '16px', height: '16px' }} />
        </button>
      )}

      {/* Brand Header */}
      <div style={{ marginBottom: '18px' }}>
        <div className="logo-placeholder" style={{ marginBottom: '6px' }}>
          <span>re</span><span className="logo-accent">Plate</span>
        </div>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
          {mode === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
        </h2>
        <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
          {mode === 'login'
            ? 'Akses portal sesuai peran organisasi Anda (Donor, Beneficiary, atau Courier)'
            : 'Daftarkan akun dan institusi Anda ke platform rePlate'}
        </p>
      </div>

      {/* Mode Tabs */}
      <div 
        style={{ 
          display: 'flex', 
          padding: '3px', 
          backgroundColor: 'var(--surface-subtle)', 
          borderRadius: '6px', 
          marginBottom: '16px',
          border: '1px solid var(--border-subtle)'
        }}
      >
        <button
          type="button"
          onClick={() => { setMode('login'); setErrorMsg(''); }}
          style={{
            flex: 1,
            padding: '7px 10px',
            borderRadius: '4px',
            fontSize: '13px',
            fontWeight: mode === 'login' ? 600 : 500,
            color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-muted)',
            backgroundColor: mode === 'login' ? '#FFFFFF' : 'transparent',
            boxShadow: mode === 'login' ? 'var(--shadow-subtle)' : 'none',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => { setMode('signup'); setErrorMsg(''); }}
          style={{
            flex: 1,
            padding: '7px 10px',
            borderRadius: '4px',
            fontSize: '13px',
            fontWeight: mode === 'signup' ? 600 : 500,
            color: mode === 'signup' ? 'var(--text-primary)' : 'var(--text-muted)',
            backgroundColor: mode === 'signup' ? '#FFFFFF' : 'transparent',
            boxShadow: mode === 'signup' ? 'var(--shadow-subtle)' : 'none',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          Daftar
        </button>
      </div>

      {/* Error message */}
      {errorMsg && (
        <div 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px', 
            padding: '8px 12px', 
            borderRadius: '6px', 
            backgroundColor: 'var(--brand-danger-soft)', 
            color: 'var(--brand-danger)', 
            fontSize: '12px', 
            marginBottom: '14px',
            border: '1px solid #F8D7DA'
          }}
        >
          <AlertCircle style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Form: LOGIN */}
      {mode === 'login' ? (
        <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Email
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail style={{ position: 'absolute', left: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
              <input 
                type="email"
                required
                placeholder="nama@email.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px 8px 32px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '13px',
                  outline: 'none',
                  backgroundColor: 'var(--bg-page)'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Kata Sandi
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock style={{ position: 'absolute', left: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
              <input 
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Kata sandi"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 34px 8px 32px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '13px',
                  outline: 'none',
                  backgroundColor: 'var(--bg-page)'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '2px'
                }}
              >
                {showPassword ? <EyeOff style={{ width: '14px', height: '14px' }} /> : <Eye style={{ width: '14px', height: '14px' }} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: '4px',
              padding: '9px 14px',
              borderRadius: '6px',
              backgroundColor: 'var(--brand-primary)',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '13px',
              border: 'none',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1
            }}
          >
            {isLoading ? 'Memproses...' : 'Masuk'}
          </button>

          {/* Quick Role Fill Pills for Demo / Testing */}
          <div style={{ marginTop: '6px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
              Akun Demo Cepat (Klik untuk mengisi):
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => fillDemoAccount(acc)}
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 8px',
                    borderRadius: '4px',
                    backgroundColor: 'var(--surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer'
                  }}
                >
                  {acc.role} ({acc.organization_name.split(' ')[0]})
                </button>
              ))}
            </div>
          </div>
        </form>
      ) : (
        /* Form: SIGN UP */
        <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>
              Peran Pengguna (Role)
            </label>
            <select
              value={signupRole}
              onChange={(e) => setSignupRole(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                fontSize: '12.5px',
                outline: 'none',
                backgroundColor: 'var(--bg-page)',
                cursor: 'pointer'
              }}
            >
              <option value="Donor">Donor — Hotel / FnB</option>
              <option value="Beneficiary">Beneficiary — Shelter / Yayasan</option>
              <option value="Courier">Courier — Kurir / Relawan Logistik</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>
              Nama Lengkap PIC
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User style={{ position: 'absolute', left: '10px', width: '13px', height: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="text"
                required
                placeholder="Nama Lengkap"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px 7px 30px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '12.5px',
                  outline: 'none',
                  backgroundColor: 'var(--bg-page)'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>
              Nama Organisasi (1 Akun = 1 Hotel / Yayasan)
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Building2 style={{ position: 'absolute', left: '10px', width: '13px', height: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="text"
                required
                placeholder="Contoh: Hotel Borobudur / Panti Asuhan An-Nur"
                value={signupOrg}
                onChange={(e) => setSignupOrg(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px 7px 30px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '12.5px',
                  outline: 'none',
                  backgroundColor: 'var(--bg-page)'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>
              Alamat Lokasi
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <MapPin style={{ position: 'absolute', left: '10px', width: '13px', height: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="text"
                placeholder="Contoh: Pasar Baru, Jakarta Pusat"
                value={signupAddress}
                onChange={(e) => setSignupAddress(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px 7px 30px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '12.5px',
                  outline: 'none',
                  backgroundColor: 'var(--bg-page)'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>
              Email
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail style={{ position: 'absolute', left: '10px', width: '13px', height: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="email"
                required
                placeholder="nama@email.com"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px 7px 30px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '12.5px',
                  outline: 'none',
                  backgroundColor: 'var(--bg-page)'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>
              Kata Sandi
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock style={{ position: 'absolute', left: '10px', width: '13px', height: '13px', color: 'var(--text-muted)' }} />
              <input 
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Minimal 6 karakter"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 32px 7px 30px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '12.5px',
                  outline: 'none',
                  backgroundColor: 'var(--bg-page)'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '8px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '2px'
                }}
              >
                {showPassword ? <EyeOff style={{ width: '13px', height: '13px' }} /> : <Eye style={{ width: '13px', height: '13px' }} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: '4px',
              padding: '9px 14px',
              borderRadius: '6px',
              backgroundColor: 'var(--brand-primary)',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '13px',
              border: 'none',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1
            }}
          >
            {isLoading ? 'Mendaftarkan...' : 'Daftar Akun'}
          </button>
        </form>
      )}
    </div>
  );

  if (blocking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: 'var(--bg-page)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}
      >
        {cardContent}
      </div>
    );
  }

  return (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        backgroundColor: 'rgba(28, 30, 33, 0.5)', 
        backdropFilter: 'blur(2px)', 
        zIndex: 110, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '16px' 
      }}
      onClick={onClose}
    >
      {cardContent}
    </div>
  );
}