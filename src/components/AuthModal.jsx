import React, { useState } from 'react';
import { loginUser, signupUser } from '../services/auth';
import LocationPickerMap from './LocationPickerMap';
import cardBg from '../assets/card2.svg';

const ROLE_OPTIONS = [
  { id: 'Donor', label: 'Donor' },
  { id: 'Beneficiary', label: 'Beneficiary' },
  { id: 'Courier', label: 'Courier' }
];

export default function AuthModal({ isOpen, onAuthSuccess, initialMode = 'login', theme = 'dark' }) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState('Donor');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [latitude, setLatitude] = useState(-6.2088);
  const [longitude, setLongitude] = useState(106.8456);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const needsPinpoint = role === 'Donor' || role === 'Beneficiary';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await loginUser({ email, password });
        if (!res.success) {
          setError(res.error || 'Login gagal. Periksa kembali email dan password.');
          setIsSubmitting(false);
          return;
        }
        onAuthSuccess(res.user);
      } else {
        if (!name.trim() || !email.trim() || !password.trim()) {
          setError('Harap isi semua kolom wajib.');
          setIsSubmitting(false);
          return;
        }
        if (needsPinpoint && (!organizationName.trim() || !address.trim())) {
          setError('Harap lengkapi nama organisasi dan pilih titik alamat pada peta.');
          setIsSubmitting(false);
          return;
        }
        const res = await signupUser({
          name,
          email,
          password,
          role,
          organization_name: needsPinpoint ? organizationName : name,
          address: needsPinpoint ? address : 'Jakarta Fleet',
          phone,
          latitude: needsPinpoint ? latitude : null,
          longitude: needsPinpoint ? longitude : null
        });
        if (!res.success) {
          setError(res.error || 'Pendaftaran akun gagal.');
          setIsSubmitting(false);
          return;
        }
        onAuthSuccess(res.user);
      }
    } catch {
      setError('Terjadi kendala saat menghubungkan ke sistem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        fontFamily: "'Poppins', sans-serif"
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'stretch',
          justifyContent: 'center',
          gap: '28px',
          maxWidth: '920px',
          width: '100%',
          flexWrap: 'wrap'
        }}
      >
        {/* LEFT CARD (Deep Red with Spaghetti & Veggies illustration) */}
        <div
          style={{
            flex: '1 1 400px',
            maxWidth: '430px',
            height: '580px',
            borderRadius: '28px',
            overflow: 'hidden',
            backgroundColor: '#8D0E17',
            backgroundImage: `url(${cardBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center bottom',
            backgroundRepeat: 'no-repeat',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
            padding: '36px 28px',
            display: 'flex',
            flexDirection: 'column',
            color: '#FFFFFF'
          }}
        >
          {/* Logo & Subtitle */}
          <div style={{ textAlign: 'center' }}>
            <h1
              className="replate-font"
              style={{
                fontSize: '34px',
                color: '#FFFFFF',
                lineHeight: 1.1,
                margin: 0
              }}
            >
              rePlate
            </h1>
            <p
              style={{
                fontSize: '12px',
                fontWeight: 500,
                color: '#FFFFFF',
                marginTop: '4px',
                letterSpacing: '0.02em'
              }}
            >
              Food Surplus Redistribution
            </p>

            <p
              style={{
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.88)',
                lineHeight: 1.5,
                maxWidth: '300px',
                margin: '22px auto 0 auto',
                letterSpacing: '0.01em'
              }}
            >
              Connecting food surplus from commercial kitchens to beneficiary shelters through smart automated redistribution.
            </p>
          </div>
        </div>

        {/* RIGHT CARD (Cream #FFFBC6, Exactly Same Height 580px) */}
        <div
          style={{
            flex: '1 1 400px',
            maxWidth: '430px',
            height: '580px',
            borderRadius: '28px',
            overflow: 'hidden',
            backgroundColor: '#FFFBC6',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
            padding: '32px 32px 24px 32px',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Top Logo */}
          <div style={{ textAlign: 'center', marginBottom: mode === 'login' ? '18px' : '10px' }}>
            <h2
              className="replate-font"
              style={{
                fontSize: '34px',
                color: '#8D0E17',
                lineHeight: 1.1,
                margin: 0
              }}
            >
              rePlate
            </h2>
            <p
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#8D0E17',
                marginTop: '2px',
                letterSpacing: '0.02em'
              }}
            >
              Food Surplus Redistribution
            </p>
          </div>

          {/* ========================================================
              LOGIN MODE
              ======================================================== */}
          {mode === 'login' ? (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div style={{ marginBottom: '18px' }}>
                <div
                  style={{
                    fontSize: '13px',
                    color: '#757575',
                    fontWeight: 500,
                    marginBottom: '2px'
                  }}
                >
                  Please enter your details
                </div>
                <h3
                  style={{
                    fontSize: '30px',
                    fontWeight: 700,
                    color: '#000000',
                    margin: 0,
                    lineHeight: 1.2
                  }}
                >
                  Welcome Back
                </h3>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ marginBottom: '14px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#000000',
                      marginBottom: '6px'
                    }}
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@organization.com"
                    style={{
                      width: '100%',
                      height: '42px',
                      padding: '0 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #DADADA',
                      backgroundColor: '#FFFBC6',
                      color: '#000000',
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: '13.5px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#000000',
                      marginBottom: '6px'
                    }}
                  >
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    style={{
                      width: '100%',
                      height: '42px',
                      padding: '0 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #DADADA',
                      backgroundColor: '#FFFBC6',
                      color: '#000000',
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: '13.5px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {error && (
                  <div
                    style={{
                      fontSize: '12px',
                      color: '#8D0E17',
                      fontWeight: 500,
                      marginBottom: '10px',
                      backgroundColor: 'rgba(141, 14, 23, 0.08)',
                      padding: '8px 10px',
                      borderRadius: '8px'
                    }}
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    width: '100%',
                    height: '46px',
                    borderRadius: '10px',
                    backgroundColor: '#8D0E17',
                    color: '#FFFFFF',
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '15px',
                    fontWeight: 600,
                    border: 'none',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    marginTop: '8px',
                    boxShadow: '0 4px 12px rgba(141, 14, 23, 0.25)',
                    transition: 'opacity 0.2s'
                  }}
                >
                  {isSubmitting ? 'Signing In...' : 'Sign In'}
                </button>

                <div
                  style={{
                    marginTop: '16px',
                    textAlign: 'center',
                    fontSize: '13px',
                    color: '#757575'
                  }}
                >
                  Don't have an account?{' '}
                  <span
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    style={{
                      color: '#0048FF',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Sign Up
                  </span>
                </div>
              </form>
            </div>
          ) : (
            /* ========================================================
               SIGNUP MODE (Scrollable inside, box remains 580px aligned)
               ======================================================== */
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
              <h3
                style={{
                  fontSize: '24px',
                  fontWeight: 700,
                  color: '#000000',
                  margin: '0 0 10px 0'
                }}
              >
                Create an Account
              </h3>

              {/* Role Selection */}
              <div style={{ marginBottom: '10px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#000000',
                    marginBottom: '6px'
                  }}
                >
                  Account Role
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  {ROLE_OPTIONS.map((opt) => {
                    const isSelected = role === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRole(opt.id)}
                        style={{
                          padding: '8px 0',
                          borderRadius: '10px',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: isSelected ? '1.5px solid #FFA34B' : '1.5px solid #DADADA',
                          backgroundColor: isSelected ? '#FFA34B' : '#FFFFFF',
                          color: isSelected ? '#FFFFFF' : '#000000',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Form Body */}
              <form
                id="signup-form"
                onSubmit={handleSubmit}
                style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}
              >
                <div
                  className="auth-scroll-container"
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    paddingRight: '6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    marginBottom: '8px'
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#000000', marginBottom: '4px' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Budi Santoso"
                      style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #DADADA',
                        backgroundColor: '#FFFBC6',
                        color: '#000000',
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#000000', marginBottom: '4px' }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@organization.com"
                      style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #DADADA',
                        backgroundColor: '#FFFBC6',
                        color: '#000000',
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#000000', marginBottom: '4px' }}>
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #DADADA',
                        backgroundColor: '#FFFBC6',
                        color: '#000000',
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#000000', marginBottom: '4px' }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #DADADA',
                        backgroundColor: '#FFFBC6',
                        color: '#000000',
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {needsPinpoint && (
                    <>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#000000', marginBottom: '4px' }}>
                          {role === 'Donor' ? 'Hotel / Restaurant Name *' : 'Shelter / Foundation Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={organizationName}
                          onChange={(e) => setOrganizationName(e.target.value)}
                          placeholder={role === 'Donor' ? 'e.g. Hotel Borobudur Jakarta' : 'e.g. Panti Asuhan An-Nur'}
                          style={{
                            width: '100%',
                            height: '38px',
                            padding: '0 12px',
                            borderRadius: '8px',
                            border: '1.5px solid #DADADA',
                            backgroundColor: '#FFFBC6',
                            color: '#000000',
                            fontFamily: "'Poppins', sans-serif",
                            fontSize: '13px',
                            outline: 'none',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#000000', marginBottom: '4px' }}>
                          Street Address &amp; Pinpoint *
                        </label>
                        <LocationPickerMap
                          address={address}
                          onAddressChange={setAddress}
                          latitude={latitude}
                          longitude={longitude}
                          onCoordinatesChange={(lat, lng) => {
                            setLatitude(lat);
                            setLongitude(lng);
                          }}
                        />
                      </div>
                    </>
                  )}

                  {error && (
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#8D0E17',
                        fontWeight: 500,
                        backgroundColor: 'rgba(141, 14, 23, 0.08)',
                        padding: '8px 10px',
                        borderRadius: '8px'
                      }}
                    >
                      {error}
                    </div>
                  )}
                </div>

                {/* Pinned Bottom Button matching Image 2 */}
                <div style={{ paddingTop: '6px' }}>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                      width: '100%',
                      height: '44px',
                      borderRadius: '10px',
                      backgroundColor: '#8D0E17',
                      color: '#FFFFFF',
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: '14.5px',
                      fontWeight: 600,
                      border: 'none',
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 12px rgba(141, 14, 23, 0.25)',
                      transition: 'opacity 0.2s'
                    }}
                  >
                    {isSubmitting ? 'Creating Account...' : 'Create Account'}
                  </button>

                  <div
                    style={{
                      marginTop: '8px',
                      textAlign: 'center',
                      fontSize: '12.5px',
                      color: '#757575'
                    }}
                  >
                    Already have an account?{' '}
                    <span
                      onClick={() => {
                        setMode('login');
                        setError('');
                      }}
                      style={{
                        color: '#0048FF',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Sign In
                    </span>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
