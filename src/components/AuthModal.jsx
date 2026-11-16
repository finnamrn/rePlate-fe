import React, { useState } from 'react';
import { 
  X, 
  UtensilsCrossed, 
  Heart, 
  Truck, 
  Lock, 
  Mail, 
  User, 
  Building2, 
  Phone, 
  MapPin, 
  Eye, 
  EyeOff, 
  AlertCircle,
  Zap
} from 'lucide-react';
import { DEMO_ACCOUNTS, loginUser, signupUser } from '../services/auth';

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onAuthSuccess, 
  initialMode = 'login',
  initialRole = 'donor'
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign Up Form State
  const [signupRole, setSignupRole] = useState(initialRole);
  const [signupName, setSignupName] = useState('');
  const [signupOrg, setSignupOrg] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupAddress, setSignupAddress] = useState('');
  const [requiresHalal, setRequiresHalal] = useState(true);
  const [requiresVegetarian, setRequiresVegetarian] = useState(false);

  if (!isOpen) return null;

  const handleQuickLogin = async (demoAccount) => {
    setErrorMsg('');
    setIsLoading(true);
    const res = await loginUser(demoAccount.email, demoAccount.password);
    setIsLoading(false);
    if (res.success) {
      if (onAuthSuccess) onAuthSuccess(res.user);
      onClose();
    } else {
      setErrorMsg(res.message || 'Login demo gagal.');
    }
  };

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
      onClose();
    } else {
      setErrorMsg(res.message || 'Email atau password salah.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!signupName.trim() || !signupEmail.trim() || !signupPassword) {
      setErrorMsg('Mohon isi nama, email, dan kata sandi.');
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
      phone: signupPhone,
      address: signupAddress,
      requires_halal: requiresHalal,
      requires_vegetarian: requiresVegetarian
    });
    setIsLoading(false);

    if (res.success) {
      if (onAuthSuccess) onAuthSuccess(res.user);
      onClose();
    } else {
      setErrorMsg(res.message || 'Pendaftaran gagal. Silakan coba lagi.');
    }
  };

  const roles = [
    {
      id: 'donor',
      title: 'Hotel / FnB Donor',
      subtitle: 'Donasi surplus makanan',
      icon: UtensilsCrossed,
      color: 'var(--brand-primary)'
    },
    {
      id: 'shelter',
      title: 'Shelter / Yayasan',
      subtitle: 'Penerima manfaat & panti',
      icon: Heart,
      color: 'var(--brand-forest)'
    },
    {
      id: 'courier',
      title: 'Kurir & Relawan',
      subtitle: 'Armada logistik distribusi',
      icon: Truck,
      color: 'var(--brand-amber)'
    }
  ];

  return (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        backgroundColor: 'rgba(28, 30, 33, 0.55)', 
        backdropFilter: 'blur(3px)', 
        zIndex: 110, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '16px' 
      }}
      onClick={onClose}
    >
      <div 
        style={{ 
          maxWidth: '520px', 
          width: '100%', 
          maxHeight: '92vh', 
          overflowY: 'auto', 
          position: 'relative', 
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-overlay)',
          padding: '28px'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Tutup modal"
          style={{ 
            position: 'absolute', 
            top: '20px', 
            right: '20px', 
            padding: '6px', 
            borderRadius: '6px', 
            color: 'var(--text-muted)',
            background: 'var(--surface-subtle)',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <X style={{ width: '16px', height: '16px' }} />
        </button>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
            <span style={{ fontSize: '22px', fontWeight: 800, color: 'var(--brand-primary)', letterSpacing: '-0.03em' }}>re</span>
            <span style={{ fontSize: '22px', fontWeight: 800, color: 'var(--brand-forest)', letterSpacing: '-0.03em' }}>Plate</span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Platform Distribusi Pangan Berlebih & Kemanusiaan
          </p>
        </div>

        {/* Tab Switcher: Masuk vs Daftar */}
        <div 
          style={{ 
            display: 'flex', 
            padding: '4px', 
            backgroundColor: 'var(--surface-subtle)', 
            borderRadius: '8px', 
            marginBottom: '20px',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(''); }}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: mode === 'login' ? 700 : 500,
              color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-muted)',
              backgroundColor: mode === 'login' ? '#FFFFFF' : 'transparent',
              boxShadow: mode === 'login' ? 'var(--shadow-card)' : 'none',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            Masuk (Login)
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setErrorMsg(''); }}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: mode === 'signup' ? 700 : 500,
              color: mode === 'signup' ? 'var(--text-primary)' : 'var(--text-muted)',
              backgroundColor: mode === 'signup' ? '#FFFFFF' : 'transparent',
              boxShadow: mode === 'signup' ? 'var(--shadow-card)' : 'none',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            Daftar Akun Baru (Sign Up)
          </button>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '10px 14px', 
              borderRadius: '6px', 
              backgroundColor: 'var(--brand-danger-soft)', 
              color: 'var(--brand-danger)', 
              fontSize: '12.5px', 
              marginBottom: '16px',
              border: '1px solid #F8D7DA'
            }}
          >
            <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ===================== MODE: LOGIN ===================== */}
        {mode === 'login' && (
          <div>
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                  Email Terdaftar
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Mail style={{ position: 'absolute', left: '12px', width: '15px', height: '15px', color: 'var(--text-muted)' }} />
                  <input 
                    type="email"
                    required
                    placeholder="nama@organisasi.id"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 12px 9px 36px',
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                  Kata Sandi
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Lock style={{ position: 'absolute', left: '12px', width: '15px', height: '15px', color: 'var(--text-muted)' }} />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 38px 9px 36px',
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
                    {showPassword ? <EyeOff style={{ width: '15px', height: '15px' }} /> : <Eye style={{ width: '15px', height: '15px' }} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  marginTop: '6px',
                  padding: '10px 16px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--brand-primary)',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  border: 'none',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.7 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {isLoading ? 'Memproses...' : 'Masuk ke Platform'}
              </button>
            </form>

            {/* Quick Demo Logins Section */}
            <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <Zap style={{ width: '14px', height: '14px', color: 'var(--brand-amber)' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Akses Cepat Demo (1-Klik)
                </span>
              </div>
              <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                Pilih profil peran di bawah untuk langsung mencoba tanpa input manual:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.role}
                    type="button"
                    onClick={() => handleQuickLogin(demo)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--surface-subtle)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--brand-primary-soft)';
                      e.currentTarget.style.borderColor = 'var(--brand-primary-line)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--surface-subtle)';
                      e.currentTarget.style.borderColor = 'var(--border-subtle)';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '18px' }}>{demo.avatar}</span>
                      <div>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {demo.name}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                          {demo.organization_name} &bull; <span style={{ color: 'var(--text-muted)' }}>{demo.email}</span>
                        </div>
                      </div>
                    </div>
                    <span 
                      style={{ 
                        fontSize: '11px', 
                        fontWeight: 600, 
                        padding: '3px 8px', 
                        borderRadius: '4px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--brand-primary)'
                      }}
                    >
                      Masuk &rarr;
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================== MODE: SIGN UP ===================== */}
        {mode === 'signup' && (
          <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            {/* Step 1: Role Selection */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Pilih Peran Entitas:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {roles.map((r) => {
                  const Icon = r.icon;
                  const isSelected = signupRole === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSignupRole(r.id)}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        padding: '10px 6px',
                        borderRadius: '8px',
                        border: isSelected ? `2px solid ${r.color}` : '1px solid var(--border-subtle)',
                        backgroundColor: isSelected ? 'var(--brand-primary-soft)' : '#FFFFFF',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <Icon style={{ width: '18px', height: '18px', color: r.color, marginBottom: '4px' }} />
                      <span style={{ fontSize: '11.5px', fontWeight: isSelected ? 700 : 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                        {r.title}
                      </span>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {r.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Entity & Name inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  {signupRole === 'donor' ? 'Nama Hotel / Resto' : signupRole === 'shelter' ? 'Nama Yayasan / Panti' : 'Afiliasi / Mitra'}
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Building2 style={{ position: 'absolute', left: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
                  <input 
                    type="text"
                    required
                    placeholder={signupRole === 'donor' ? 'Contoh: Hotel Mulia' : signupRole === 'shelter' ? 'Panti Asuhan Kasih' : 'GoSend Mitra'}
                    value={signupOrg}
                    onChange={(e) => setSignupOrg(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 30px',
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
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Nama PIC / Akun
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User style={{ position: 'absolute', left: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
                  <input 
                    type="text"
                    required
                    placeholder="Nama Lengkap"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 30px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '12.5px',
                      outline: 'none',
                      backgroundColor: 'var(--bg-page)'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Email & Phone */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Email
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Mail style={{ position: 'absolute', left: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
                  <input 
                    type="email"
                    required
                    placeholder="email@domain.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 30px',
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
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  No. Telepon / WhatsApp
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Phone style={{ position: 'absolute', left: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
                  <input 
                    type="tel"
                    placeholder="0812xxxxxxx"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 30px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '12.5px',
                      outline: 'none',
                      backgroundColor: 'var(--bg-page)'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Kata Sandi (Minimal 6 karakter)
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock style={{ position: 'absolute', left: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
                <input 
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 34px 8px 30px',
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

            {/* Address */}
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Alamat Operasional (Area Jakarta & Sekitarnya)
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <MapPin style={{ position: 'absolute', left: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
                <input 
                  type="text"
                  placeholder="Misal: Menteng, Jakarta Pusat"
                  value={signupAddress}
                  onChange={(e) => setSignupAddress(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px 8px 30px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '12.5px',
                    outline: 'none',
                    backgroundColor: 'var(--bg-page)'
                  }}
                />
              </div>
            </div>

            {/* Shelter Specific: Dietary Requirements */}
            {signupRole === 'shelter' && (
              <div style={{ padding: '10px 12px', backgroundColor: 'var(--surface-subtle)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
                  Preferensi & Kebutuhan Diet Khusus Shelter:
                </div>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={requiresHalal} 
                      onChange={(e) => setRequiresHalal(e.target.checked)} 
                    />
                    Wajib 100% Halal
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={requiresVegetarian} 
                      onChange={(e) => setRequiresVegetarian(e.target.checked)} 
                    />
                    Prioritas Vegetarian
                  </label>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{
                marginTop: '6px',
                padding: '10px 16px',
                borderRadius: '6px',
                backgroundColor: 'var(--brand-primary)',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13.5px',
                border: 'none',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {isLoading ? 'Mendaftarkan...' : 'Daftar & Masuk ke Portal'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
