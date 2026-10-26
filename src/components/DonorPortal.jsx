import React, { useState } from 'react';
import { PlusCircle, Clock, ShieldCheck, Cpu, Utensils, CheckCircle, Sparkles, Filter, AlertTriangle } from 'lucide-react';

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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', padding: '24px 0' }}>
      
      {/* Top Banner */}
      <div className="card card-hero" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="badge badge-primary" style={{ marginBottom: '8px' }}>Hotel Kitchen Portal</span>
          <h1 style={{ fontSize: '26px', color: '#0F172A' }}>{hotel.name}</h1>
          <p style={{ fontSize: '13px', color: '#64748B' }}>
            {hotel.address} • Executive Chef: <strong>{hotel.chef}</strong> • Verified Partner 🛡️
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ background: '#FFFFFF', padding: '12px 18px', borderRadius: '12px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#E98256' }}>{listings.filter(l => l.status === 'Pending').length}</span>
            <p style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Pending Matches</p>
          </div>
          <div style={{ background: '#FFFFFF', padding: '12px 18px', borderRadius: '12px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#10B981' }}>{listings.filter(l => l.status === 'Matched').length}</span>
            <p style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Active Matches</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Form on Left, Agentic AI Terminal on Right */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '24px' }}>
        
        {/* Left Card: Three-Tap Listing Form */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '18px' }}>Three-Tap Surplus Food Listing</h2>
              <p style={{ fontSize: '12px', color: '#64748B' }}>Input fresh edible surplus from banquet & buffets before shelf life expires</p>
            </div>
            <span className="badge badge-amber">⚡ Instant AI Match</span>
          </div>

          {/* Quick Presets */}
          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
              Quick Presets (1-Click Fill)
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {presets.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: '8px',
                    background: foodTitle === p.title ? '#FFF1E8' : '#F1F5F9',
                    color: foodTitle === p.title ? '#E98256' : '#475569',
                    border: foodTitle === p.title ? '1px solid #FED7AA' : '1px solid transparent'
                  }}
                >
                  {p.title.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Food Title / Description</label>
              <input
                type="text"
                className="form-input"
                value={foodTitle}
                onChange={e => setFoodTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {categories.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '6px 14px',
                      borderRadius: '8px',
                      background: category === cat ? '#E98256' : '#F1F5F9',
                      color: category === cat ? '#FFFFFF' : '#475569',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Estimated Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={weightKg}
                  onChange={e => setWeightKg(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Portion Count (Servings)</label>
                <input
                  type="number"
                  className="form-input"
                  value={portions}
                  onChange={e => setPortions(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Cooked Time</label>
                <input
                  type="text"
                  className="form-input"
                  value={cookedTime}
                  onChange={e => setCookedTime(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Expiration Window (Cutoff)</label>
                <input
                  type="text"
                  className="form-input"
                  value={expiryTime}
                  onChange={e => setExpiryTime(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Dietary Compliance Tags</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {['Halal', 'Vegetarian', 'Non-Vegetarian'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '6px 14px',
                      borderRadius: '8px',
                      background: dietaryTags.includes(tag) ? '#E98256' : '#F1F5F9',
                      color: dietaryTags.includes(tag) ? '#FFFFFF' : '#475569',
                      border: '1px solid ' + (dietaryTags.includes(tag) ? '#D77246' : '#E2E8F0')
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isAiNegotiating}
              style={{ width: '100%', padding: '12px', fontSize: '15px' }}
            >
              {isAiNegotiating ? (
                <>
                  <Cpu className="animate-spin" style={{ width: '18px', height: '18px' }} />
                  <span>AI Agent Negotiating Matches...</span>
                </>
              ) : (
                <>
                  <Sparkles style={{ width: '18px', height: '18px' }} />
                  <span>Submit Listing to Multi-Agent Engine</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Card: Multi-Agent AI Decision Terminal */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: isAiNegotiating ? '#F59E0B' : '#10B981' }}></div>
              <h2 style={{ fontSize: '18px' }}>LangGraph Multi-Agent Terminal</h2>
            </div>
            <span className="badge badge-success">Stateful AI Engine</span>
          </div>

          <p style={{ fontSize: '12px', color: '#64748B', marginBottom: '16px' }}>
            Donor Agent & Beneficiary Agents autonomously evaluate proximity, capacity limits, dietary compliance, and traffic in real-time.
          </p>

          {/* Stepper Display */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
            
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: aiStep >= 1 ? '#ECFDF5' : '#F1F5F9', color: aiStep >= 1 ? '#059669' : '#94A3B8', border: '1px solid ' + (aiStep >= 1 ? '#A7F3D0' : '#CBD5E1'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px', shrink: 0 }}>
                1
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: aiStep >= 1 ? '#0F172A' : '#94A3B8' }}>
                  Perception & Food Safety Verification
                </span>
                <p style={{ fontSize: '11px', color: '#64748B' }}>
                  Verifies cooked time, storage temperature, and expiry window ({expiryTime}). Safety margin approved.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: aiStep >= 2 ? '#ECFDF5' : '#F1F5F9', color: aiStep >= 2 ? '#059669' : '#94A3B8', border: '1px solid ' + (aiStep >= 2 ? '#A7F3D0' : '#CBD5E1'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px', shrink: 0 }}>
                2
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: aiStep >= 2 ? '#0F172A' : '#94A3B8' }}>
                  Spatial Search Radius Expansion
                </span>
                <p style={{ fontSize: '11px', color: '#64748B' }}>
                  Scanned 3km radius from {hotel.address} &rarr; expanded to 5km &rarr; found 3 eligible beneficiary shelters.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: aiStep >= 3 ? '#ECFDF5' : '#F1F5F9', color: aiStep >= 3 ? '#059669' : '#94A3B8', border: '1px solid ' + (aiStep >= 3 ? '#A7F3D0' : '#CBD5E1'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px', shrink: 0 }}>
                3
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: aiStep >= 3 ? '#0F172A' : '#94A3B8' }}>
                  Dietary & Capacity Constraint Solving
                </span>
                <p style={{ fontSize: '11px', color: '#64748B' }}>
                  Checking Halal compliance (Required = true) and shelter capacity constraint (30 portions &le; 50 max capacity).
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: aiStep >= 4 ? '#ECFDF5' : '#F1F5F9', color: aiStep >= 4 ? '#059669' : '#94A3B8', border: '1px solid ' + (aiStep >= 4 ? '#A7F3D0' : '#CBD5E1'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px', shrink: 0 }}>
                4
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: aiStep >= 4 ? '#0F172A' : '#94A3B8' }}>
                  Autonomous Match Resolution & Quota Allocation
                </span>
                <p style={{ fontSize: '11px', color: '#64748B' }}>
                  Highest score match: <strong>Panti Asuhan An-Nur (Score: 0.96)</strong>. Handover PIN generated: <code style={{ background: '#F1F5F9', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>8492</code>.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: aiStep >= 5 ? '#ECFDF5' : '#F1F5F9', color: aiStep >= 5 ? '#059669' : '#94A3B8', border: '1px solid ' + (aiStep >= 5 ? '#A7F3D0' : '#CBD5E1'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px', shrink: 0 }}>
                5
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: aiStep >= 5 ? '#0F172A' : '#94A3B8' }}>
                  Logistics Dispatch & Route Dispatched
                </span>
                <p style={{ fontSize: '11px', color: '#64748B' }}>
                  Dispatched to Courier Dimas Wicaksono (Yamaha NMAX). Navigation ETA: 18 minutes.
                </p>
              </div>
            </div>

          </div>

          {/* Live Log Console */}
          <div style={{ background: '#0F172A', borderRadius: '12px', padding: '12px 16px', color: '#38BDF8', fontFamily: 'monospace', fontSize: '11px', marginTop: '16px', overflowX: 'auto' }}>
            <span style={{ color: '#94A3B8' }}>[Agentic-Runtime]</span> {isAiNegotiating ? 'Evaluating heuristic cost function...' : 'Status: Ready for next listing.'}
          </div>
        </div>

      </div>

      {/* Bottom Section: Food Surplus Listings Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '18px' }}>Surplus Food Listings Database</h2>
            <p style={{ fontSize: '12px', color: '#64748B' }}>All surplus food batches recorded by {hotel.name}</p>
          </div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>
            Total Batches: {listings.length}
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #E2E8F0', color: '#64748B', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 8px' }}>Food Item</th>
                <th style={{ padding: '12px 8px' }}>Category</th>
                <th style={{ padding: '12px 8px' }}>Weight / Portions</th>
                <th style={{ padding: '12px 8px' }}>Dietary</th>
                <th style={{ padding: '12px 8px' }}>Expiration</th>
                <th style={{ padding: '12px 8px' }}>Status</th>
                <th style={{ padding: '12px 8px' }}>Destination</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '12px 8px', fontWeight: 700, color: '#0F172A' }}>
                    {item.food_title}
                  </td>
                  <td style={{ padding: '12px 8px', color: '#64748B' }}>
                    {item.category}
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <strong style={{ color: '#E98256' }}>{item.weight_kg} kg</strong>
                    <span style={{ color: '#94A3B8', fontSize: '11px', marginLeft: '6px' }}>({item.portion_count} portions)</span>
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {item.dietary_tags?.map(t => (
                        <span key={t} style={{ fontSize: '10px', fontWeight: 700, background: '#F1F5F9', padding: '2px 6px', borderRadius: '4px', color: '#475569' }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '12px 8px', color: '#EF4444', fontWeight: 600, fontSize: '12px' }}>
                    {item.expiration_time}
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <span className={`badge ${
                      item.status === 'Matched' ? 'badge-success' :
                      item.status === 'Completed' ? 'badge-blue' : 'badge-amber'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', fontWeight: 600, color: '#334155' }}>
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
