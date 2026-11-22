import React, { useState } from 'react';
import { Clock, Sparkles, AlertTriangle, MapPin, KeyRound } from 'lucide-react';

export default function DonorPortal({
  donorUser,
  listings,
  onAddListing,
  isAiNegotiating,
  lastAgentResult
}) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [foodTitle, setFoodTitle] = useState('');
  const [category, setCategory] = useState('Protein & Carbs');
  const [batchDate, setBatchDate] = useState(todayStr);
  const [weightKg, setWeightKg] = useState('15.0');
  const [portionCount, setPortionCount] = useState('30');
  const [cookedHoursAgo, setCookedHoursAgo] = useState('1');
  const [expiryInHours, setExpiryInHours] = useState('3');
  const [dietaryTags, setDietaryTags] = useState(['Halal', 'Non-Vegetarian']);

  const toggleTag = (tag) => {
    setDietaryTags(prev => {
      if (tag === 'Vegetarian') {
        return prev.includes('Vegetarian')
          ? prev.filter(t => t !== 'Vegetarian')
          : [...prev.filter(t => t !== 'Non-Vegetarian'), 'Vegetarian'];
      }
      if (tag === 'Non-Vegetarian') {
        return prev.includes('Non-Vegetarian')
          ? prev.filter(t => t !== 'Non-Vegetarian')
          : [...prev.filter(t => t !== 'Vegetarian'), 'Non-Vegetarian'];
      }
      return prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag];
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!foodTitle.trim()) return;

    const nowMs = Date.now();
    const cookedOffsetHrs = Math.max(0, parseFloat(cookedHoursAgo) || 0);
    const expiryOffsetHrs = Math.max(0.01, parseFloat(expiryInHours) || 0.1);
    const halalLabel = dietaryTags.includes('Halal') ? 'Halal' : 'Non-Halal';

    onAddListing({
      donor_id: donorUser.id,
      hotel_name: donorUser.organization_name || donorUser.name,
      hotel_address: donorUser.address || '',
      food_title: foodTitle.trim(),
      category: `${category} (${halalLabel})`,
      batch_date: batchDate || todayStr,
      weight_kg: parseFloat(weightKg) || 10.0,
      portion_count: parseInt(portionCount, 10) || 20,
      cooked_time: new Date(nowMs - cookedOffsetHrs * 3600000).toISOString(),
      expiration_time: new Date(nowMs + expiryOffsetHrs * 3600000).toISOString(),
      dietary_tags: dietaryTags
    });

    setFoodTitle('');
  };

  const getRemainingHours = (expirationTime) => {
    if (!expirationTime) return '0.0';
    const diff = (Date.parse(expirationTime) - Date.now()) / 3600000;
    return Math.max(0, diff).toFixed(1);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
            Hotel &amp; FnB Donor Portal
          </div>
          <h1 className="page-title">{donorUser.organization_name || donorUser.name}</h1>
          <p className="page-subtitle">
            {donorUser.address || 'Jakarta'}
            {donorUser.latitude && donorUser.longitude ? ` (${donorUser.latitude}, ${donorUser.longitude})` : ''}
            {' • '}PIC: <strong>{donorUser.name}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}>
              {listings.length}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Posted Batches</span>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-subtle)' }} />
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--brand-forest)', display: 'block' }}>
              {listings.filter(l => l.status === 'Matched' || l.status === 'Delivered').length}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Matched / Rescued</span>
          </div>
        </div>
      </div>

      {/* Log Surplus Food Batch Panel */}
      <div className="panel" style={{ marginBottom: '32px' }}>
        <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '14px' }}>
          <h2 className="section-title">Log Surplus Food Batch</h2>
          <p className="section-desc">
            Records batch date, portions, and safe cutoff window &rarr; runs OSRM distance + LangGraph beneficiary matching
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="form-field">
              <label className="form-label">Food Title / Menu Item</label>
              <input
                type="text"
                className="form-control"
                value={foodTitle}
                onChange={e => setFoodTitle(e.target.value)}
                placeholder="e.g. Nasi Box Ayam Bakar"
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                <option value="Protein & Carbs">Protein &amp; Carbs</option>
                <option value="Vegetarian & Fiber">Vegetarian &amp; Fiber</option>
                <option value="Bakery & Pastries">Bakery &amp; Pastries</option>
                <option value="Fresh Produce & Fruit">Fresh Produce &amp; Fruit</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Batch Date (For Impact Trend)</label>
              <input
                type="date"
                className="form-control num"
                value={batchDate}
                onChange={e => setBatchDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
            <div className="form-field">
              <label className="form-label">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                className="form-control num"
                value={weightKg}
                onChange={e => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Portions (servings)</label>
              <input
                type="number"
                min="1"
                className="form-control num"
                value={portionCount}
                onChange={e => setPortionCount(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Cooked (Hours Ago)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="12"
                className="form-control num"
                value={cookedHoursAgo}
                onChange={e => setCookedHoursAgo(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Safe Window (Hours Left)</label>
              <input
                type="number"
                step="0.05"
                min="0.05"
                max="24"
                className="form-control num"
                value={expiryInHours}
                onChange={e => setExpiryInHours(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>Dietary Tags</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['Halal', 'Vegetarian', 'Non-Vegetarian'].map(tag => {
                const active = dietaryTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      border: active ? '1px solid var(--brand-primary)' : '1px solid var(--border-strong)',
                      backgroundColor: active ? 'var(--brand-primary-soft)' : 'var(--surface)',
                      color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    {active ? `✓ ${tag}` : tag}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isAiNegotiating}
            className="btn btn-primary"
            style={{ width: '100%', padding: '11px', fontSize: '14px', marginTop: '4px' }}
          >
            {isAiNegotiating ? 'Running OSRM + LangGraph Matching Agent...' : 'Submit Food Batch'}
          </button>
        </form>

        {/* LangGraph Agent Decision Trace */}
        {lastAgentResult && (
          <div
            style={{
              marginTop: '20px',
              padding: '14px 16px',
              borderRadius: '8px',
              backgroundColor: lastAgentResult.status === 'success' ? 'var(--brand-forest-soft)' : '#FFFBEB',
              border: `1px solid ${lastAgentResult.status === 'success' ? 'var(--brand-forest-line)' : '#FDE68A'}`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              {lastAgentResult.status === 'success' ? (
                <Sparkles style={{ width: '16px', height: '16px', color: 'var(--brand-forest)' }} />
              ) : (
                <AlertTriangle style={{ width: '16px', height: '16px', color: '#B45309' }} />
              )}
              <strong style={{ fontSize: '13px', color: lastAgentResult.status === 'success' ? 'var(--brand-forest)' : '#92400E' }}>
                LangGraph Agent Decision Trace ({lastAgentResult.status})
              </strong>
            </div>

            {Array.isArray(lastAgentResult.logs) && lastAgentResult.logs.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {lastAgentResult.logs.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Surplus History Table */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '14px' }}>
          <div>
            <h2 className="section-title">Surplus History &amp; Destination Tracking</h2>
            <p className="section-desc">Shows exact beneficiary shelter destination and unique handover PIN for each matched batch</p>
          </div>
          <span className="num" style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
            <strong>{listings.length}</strong> batches logged
          </span>
        </div>

        <div className="panel" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Date &amp; Item</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Amount</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Cutoff</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Destination Beneficiary</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Match PIN</th>
              </tr>
            </thead>
            <tbody>
              {listings.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No surplus batches posted yet. Submit a batch above to run matching.
                  </td>
                </tr>
              ) : (
                listings.map((item, idx) => {
                  const isMatched = item.status === 'Matched' || item.status === 'Delivered';
                  return (
                    <tr key={item.id || idx} style={{ borderBottom: idx === listings.length - 1 ? 'none' : '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '14px 16px' }}>
                        <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{item.food_title}</strong>
                        <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          {item.batch_date || todayStr} &bull; {item.category}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }} className="num">
                        <strong>{item.weight_kg} kg</strong>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>({item.portion_count} svgs)</span>
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--brand-danger)', fontWeight: 500 }} className="num">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Clock style={{ width: '13px', height: '13px' }} />
                          {getRemainingHours(item.expiration_time)}h
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span className={`status-pill ${isMatched ? 'status-pill-matched' : 'status-pill-neutral'}`}>
                          {item.status || 'Pending'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                        {item.matched_beneficiary ? (
                          <div>
                            <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{item.matched_beneficiary}</strong>
                            {item.beneficiary_address && (
                              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                <MapPin style={{ width: '11px', height: '11px' }} />
                                {item.beneficiary_address}
                              </span>
                            )}
                          </div>
                        ) : (
                          'Unmatched'
                        )}
                      </td>
                      <td style={{ padding: '14px 16px' }} className="num">
                        {item.verification_pin ? (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '3px 8px',
                              borderRadius: '4px',
                              backgroundColor: 'var(--surface-subtle)',
                              border: '1px solid var(--border-strong)',
                              fontWeight: 700,
                              color: 'var(--text-primary)'
                            }}
                          >
                            <KeyRound style={{ width: '12px', height: '12px', color: 'var(--brand-primary)' }} />
                            {item.verification_pin}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>&mdash;</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}