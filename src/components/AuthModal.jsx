import React, { useState } from 'react';
import { loginUser, signupUser } from '../services/auth';
import LocationPickerMap from './LocationPickerMap';

const PUBLIC_ROLES = [
  { id: 'Donor', label: 'Hotel / FnB Donor', desc: 'Log surplus food & view ESG impact' },
  { id: 'Beneficiary', label: 'Shelter / Beneficiary', desc: 'Configure dietary rules & receive food' },
  { id: 'Courier', label: 'Courier', desc: 'Follow street route & verify handover PIN' }
];

export default function AuthModal({ isOpen, onAuthSuccess, initialMode = 'login' }) {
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
          setError(res.error || 'Login failed.');
          setIsSubmitting(false);
          return;
        }
        onAuthSuccess(res.user);
      } else {
        if (!name.trim() || !email.trim() || !password.trim()) {
          setError('Please complete all required fields.');
          setIsSubmitting(false);
          return;
        }
        if (needsPinpoint && (!organizationName.trim() || !address.trim())) {
          setError('Please enter your organization name and select your pinpoint address on the map.');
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
          setError(res.error || 'Signup failed.');
          setIsSubmitting(false);
          return;
        }
        onAuthSuccess(res.user);
      }
    } catch {
      setError('Authentication error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-page)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px'
      }}
    >
      <div
        className="panel"
        style={{
          width: '100%',
          maxWidth: mode === 'signup' && needsPinpoint ? '560px' : '440px',
          padding: '28px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <span className="brand-wordmark" style={{ fontSize: '20px' }}>rePlate</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Food Surplus Redistribution</span>
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '6px',
            backgroundColor: 'var(--surface-subtle)',
            padding: '4px',
            borderRadius: '8px',
            marginBottom: '20px'
          }}
        >
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            style={{
              padding: '8px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              backgroundColor: mode === 'login' ? 'var(--surface)' : 'transparent',
              color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: mode === 'login' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              cursor: 'pointer'
            }}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            style={{
              padding: '8px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              backgroundColor: mode === 'signup' ? 'var(--surface)' : 'transparent',
              color: mode === 'signup' ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: mode === 'signup' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              cursor: 'pointer'
            }}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {mode === 'signup' && (
            <>
              <div>
                <label className="form-label" style={{ marginBottom: '6px', display: 'block' }}>
                  Account Role
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {PUBLIC_ROLES.map(r => {
                    const selected = role === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id)}
                        style={{
                          padding: '8px',
                          borderRadius: '8px',
                          textAlign: 'left',
                          border: selected ? '1.5px solid var(--brand-primary)' : '1px solid var(--border-strong)',
                          backgroundColor: selected ? 'var(--brand-primary-soft)' : 'var(--surface)',
                          cursor: 'pointer'
                        }}
                      >
                        <strong style={{ fontSize: '12px', display: 'block', color: 'var(--text-primary)' }}>
                          {r.label}
                        </strong>
                        <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', lineHeight: 1.3, display: 'block', marginTop: '2px' }}>
                          {r.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-field">
                <label className="form-label">Full Name (PIC)</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Kayla Joanna"
                  required
                />
              </div>

              {needsPinpoint && (
                <>
                  <div className="form-field">
                    <label className="form-label">
                      {role === 'Donor' ? 'Hotel / Restaurant Name' : 'Shelter / Yayasan Name'}
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={organizationName}
                      onChange={e => setOrganizationName(e.target.value)}
                      placeholder={role === 'Donor' ? 'e.g. Hotel Borobudur Jakarta' : 'e.g. Panti Asuhan An-Nur'}
                      required
                    />
                  </div>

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
                </>
              )}

              <div className="form-field">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+62 812-xxxx-xxxx"
                />
              </div>
            </>
          )}

          <div className="form-field">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@organization.com"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div style={{ fontSize: '12.5px', color: 'var(--brand-danger)', backgroundColor: '#FEF2F2', padding: '8px 10px', borderRadius: '6px' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '10px', fontSize: '13.5px', marginTop: '4px' }}
          >
            {isSubmitting ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}