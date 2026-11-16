import React, { useState } from 'react';
import { Check } from 'lucide-react';

export default function DonorPortal({ 
  hotel, 
  listings, 
  onAddListing, 
  isAiNegotiating, 
  aiStep 
}) {
  const [foodTitle, setFoodTitle] = useState('Nasi Box Ayam Bakar (Halal)');
  const [category, setCategory] = useState('Protein & Carbs');
  const [weightKg, setWeightKg] = useState('15.4');
  const [portions, setPortions] = useState('30');
  const [cookedTime, setCookedTime] = useState('1 hour ago');
  const [expiryTime, setExpiryTime] = useState('3 hours remaining');
  const [dietaryTags, setDietaryTags] = useState(['Halal', 'Non-Vegetarian']);

  const categories = [
    'Protein & Carbs',
    'Bakery',
    'Carbs',
    'Vegetables & Fruits',
    'Protein'
  ];

  const presets = [
    { title: 'Nasi Box Ayam Bakar (Halal)', cat: 'Protein & Carbs', wt: '15.4', pt: '30', tags: ['Halal', 'Non-Vegetarian'] },
    { title: 'Assorted Pastry & Croissant', cat: 'Bakery', wt: '5.0', pt: '50', tags: ['Vegetarian', 'Halal'] },
    { title: 'Buffet Nasi Goreng Seafood', cat: 'Carbs', wt: '20.0', pt: '40', tags: ['Halal', 'Non-Vegetarian'] },
    { title: 'Vegetarian Salad & Fruit Platter', cat: 'Vegetables & Fruits', wt: '8.5', pt: '20', tags: ['Vegetarian', 'Halal'] }
  ];

  const handleApplyPreset = (p) => {
    setFoodTitle(p.title);
    setCategory(p.cat);
    setWeightKg(p.wt);
    setPortions(p.pt);
    setDietaryTags(p.tags);
  };

  const toggleTag = (tag) => {
    setDietaryTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddListing({
      food_title: foodTitle,
      category,
      weight_kg: parseFloat(weightKg) || 10,
      portion_count: parseInt(portions) || 20,
      cooked_time: cookedTime,
      expiration_time: expiryTime,
      dietary_tags: dietaryTags,
      hotel_name: hotel.name,
      donor_id: hotel.id
    });
  };

  const pendingCount = listings.filter(l => l.status === 'Pending').length;
  const matchedCount = listings.filter(l => l.status === 'Matched' || l.status === 'Completed').length;

  return (
    <div>
      
      {/* Open Page Header */}
      <div className="page-header">
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
            Hotel Donor Portal
          </div>
          <h1 className="page-title">{hotel.name}</h1>
          <p className="page-subtitle">
            {hotel.address} &bull; Executive Chef: <strong>{hotel.chef}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}>{pendingCount}</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Pending</span>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-subtle)' }} />
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--brand-forest)', display: 'block' }}>{matchedCount}</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Active</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Working Area */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)', gap: '32px', marginBottom: '40px' }}>
        
        {/* Form Panel */}
        <div className="panel">
          <div style={{ marginBottom: '18px' }}>
            <h2 className="section-title">Log Surplus Food Batch</h2>
            <p className="section-desc">Quick entry for banquet surplus before shelf life expires</p>
          </div>

          {/* Presets Row */}
          <div style={{ marginBottom: '18px' }}>
            <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
              Standard items
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {presets.map((p, i) => {
                const isSelected = foodTitle === p.title;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleApplyPreset(p)}
                    style={{
                      fontSize: '12px',
                      fontWeight: 500,
                      padding: '4px 10px',
                      borderRadius: '4px',
                      backgroundColor: isSelected ? 'var(--brand-primary-soft)' : 'var(--surface-subtle)',
                      color: isSelected ? 'var(--brand-primary)' : 'var(--text-secondary)',
                      border: isSelected ? '1px solid var(--brand-primary-line)' : '1px solid transparent',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {p.title.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label className="form-label">Food Title</label>
              <input
                type="text"
                className="form-control"
                value={foodTitle}
                onChange={e => setFoodTitle(e.target.value)}
                placeholder="e.g. Nasi Box Ayam Bakar (Halal)"
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Category</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {categories.map(cat => {
                  const isCat = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      style={{
                        fontSize: '12px',
                        fontWeight: isCat ? 600 : 500,
                        padding: '6px 12px',
                        borderRadius: '4px',
                        backgroundColor: isCat ? 'var(--brand-primary)' : 'var(--surface-subtle)',
                        color: isCat ? '#FFFFFF' : 'var(--text-secondary)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-field">
                <label className="form-label">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-control num"
                  value={weightKg}
                  onChange={e => setWeightKg(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label">Portions (Servings)</label>
                <input
                  type="number"
                  className="form-control num"
                  value={portions}
                  onChange={e => setPortions(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-field">
                <label className="form-label">Cooked Time</label>
                <input
                  type="text"
                  className="form-control"
                  value={cookedTime}
                  onChange={e => setCookedTime(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Expiration Cutoff</label>
                <input
                  type="text"
                  className="form-control"
                  value={expiryTime}
                  onChange={e => setExpiryTime(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Dietary Tags</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['Halal', 'Vegetarian', 'Non-Vegetarian'].map(tag => {
                  const active = dietaryTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      style={{
                        fontSize: '12px',
                        fontWeight: active ? 600 : 500,
                        padding: '5px 12px',
                        borderRadius: '4px',
                        backgroundColor: active ? 'var(--brand-primary-soft)' : 'var(--surface)',
                        color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                        border: active ? '1px solid var(--brand-primary)' : '1px solid var(--border-strong)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      {active && <Check style={{ width: '12px', height: '12px' }} />}
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isAiNegotiating}
              style={{ width: '100%', padding: '10px 16px', fontSize: '14px', marginTop: '6px' }}
            >
              {isAiNegotiating ? 'Evaluating Matches...' : 'Submit Food Batch'}
            </button>
          </form>
        </div>

        {/* Live Matching Status (Open timeline layout, not boxed in another heavy card) */}
        <div style={{ padding: '8px 0' }}>
          <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            <h2 className="section-title">Matching Status</h2>
            <p className="section-desc">
              {isAiNegotiating ? 'Reconciling constraints across nearby shelters' : 'System standby for next entry'}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: aiStep >= 1 ? 'var(--brand-forest-soft)' : 'var(--surface-subtle)', color: aiStep >= 1 ? 'var(--brand-forest)' : 'var(--text-muted)', border: '1px solid ' + (aiStep >= 1 ? 'var(--brand-forest-line)' : 'var(--border-subtle)'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px', flexShrink: 0 }}>
                1
              </div>
              <div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: aiStep >= 1 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  Food Safety Verification
                </span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Cooked {cookedTime}, expiration cutoff within {expiryTime}.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: aiStep >= 2 ? 'var(--brand-forest-soft)' : 'var(--surface-subtle)', color: aiStep >= 2 ? 'var(--brand-forest)' : 'var(--text-muted)', border: '1px solid ' + (aiStep >= 2 ? 'var(--brand-forest-line)' : 'var(--border-subtle)'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px', flexShrink: 0 }}>
                2
              </div>
              <div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: aiStep >= 2 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  Spatial Radius Search
                </span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Scanning beneficiary radius (3km &rarr; 5km) from {hotel.address}.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: aiStep >= 3 ? 'var(--brand-forest-soft)' : 'var(--surface-subtle)', color: aiStep >= 3 ? 'var(--brand-forest)' : 'var(--text-muted)', border: '1px solid ' + (aiStep >= 3 ? 'var(--brand-forest-line)' : 'var(--border-subtle)'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px', flexShrink: 0 }}>
                3
              </div>
              <div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: aiStep >= 3 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  Dietary & Capacity Matching
                </span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Evaluating Halal compliance and shelter intake quotas.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: aiStep >= 4 ? 'var(--brand-forest-soft)' : 'var(--surface-subtle)', color: aiStep >= 4 ? 'var(--brand-forest)' : 'var(--text-muted)', border: '1px solid ' + (aiStep >= 4 ? 'var(--brand-forest-line)' : 'var(--border-subtle)'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px', flexShrink: 0 }}>
                4
              </div>
              <div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: aiStep >= 4 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  Match Resolution
                </span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Matched to <strong>Panti Asuhan An-Nur</strong>. Handover PIN: <code className="num" style={{ backgroundColor: 'var(--surface-subtle)', padding: '1px 4px', borderRadius: '3px' }}>8492</code>.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: aiStep >= 5 ? 'var(--brand-forest-soft)' : 'var(--surface-subtle)', color: aiStep >= 5 ? 'var(--brand-forest)' : 'var(--text-muted)', border: '1px solid ' + (aiStep >= 5 ? 'var(--brand-forest-line)' : 'var(--border-subtle)'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px', flexShrink: 0 }}>
                5
              </div>
              <div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: aiStep >= 5 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  Courier Dispatched
                </span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Assigned to Courier Dimas Wicaksono. Route navigation ETA: 18 min.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Food Surplus Listings Table (Open table layout, no unnecessary enclosing card) */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '14px' }}>
          <div>
            <h2 className="section-title">Surplus History</h2>
            <p className="section-desc">Recorded batches from {hotel.name}</p>
          </div>
          <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
            <span className="num" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{listings.length}</span> batches logged
          </span>
        </div>

        <div style={{ overflowX: 'auto', backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontSize: '11.5px', fontWeight: 600 }}>
                <th style={{ padding: '10px 14px' }}>Item</th>
                <th style={{ padding: '10px 14px' }}>Category</th>
                <th style={{ padding: '10px 14px' }}>Amount</th>
                <th style={{ padding: '10px 14px' }}>Dietary</th>
                <th style={{ padding: '10px 14px' }}>Cutoff</th>
                <th style={{ padding: '10px 14px' }}>Status</th>
                <th style={{ padding: '10px 14px' }}>Destination</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '11px 14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {item.food_title}
                  </td>
                  <td style={{ padding: '11px 14px', color: 'var(--text-secondary)' }}>
                    {item.category}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <span className="num" style={{ fontWeight: 600 }}>{item.weight_kg} kg</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '11.5px', marginLeft: '5px' }}>({item.portion_count} svgs)</span>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {item.dietary_tags?.map(t => (
                        <span key={t} style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px', color: 'var(--brand-danger)', fontSize: '12px' }}>
                    {item.expiration_time}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <span className={`status-pill ${
                      item.status === 'Matched' ? 'status-pill-matched' :
                      item.status === 'Completed' ? 'status-pill-neutral' : 'status-pill-pending'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ padding: '11px 14px', color: 'var(--text-secondary)' }}>
                    {item.matched_beneficiary || 'Searching...'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
