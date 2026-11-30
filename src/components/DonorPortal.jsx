import React, { useState } from 'react';
import { Clock, Sparkles, AlertTriangle, MapPin, KeyRound } from 'lucide-react';
import hotelBg from '../assets/hotel bg.png';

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
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' or 'asc'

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

  const parseDecimal = (val, fallback) => {
    const normalized = String(val ?? '').replace(',', '.').trim();
    const parsed = parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!foodTitle.trim()) return;

    const nowMs = Date.now();
    const cookedOffsetHrs = Math.max(0, parseDecimal(cookedHoursAgo, 0));
    const expiryOffsetHrs = Math.max(0.01, parseDecimal(expiryInHours, 0.1));
    const halalLabel = dietaryTags.includes('Halal') ? 'Halal' : 'Non-Halal';

    onAddListing({
      donor_id: donorUser.profile_id || donorUser.id,
      hotel_name: donorUser.organization_name || donorUser.name,
      hotel_address: donorUser.address || '',
      food_title: foodTitle.trim(),
      category: `${category} (${halalLabel})`,
      batch_date: batchDate || todayStr,
      weight_kg: parseDecimal(weightKg, 10.0),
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

  const matchedCount = listings.filter(l => l.status === 'Matched' || l.status === 'Delivered').length;

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* 1. Header Banner matching mockup */}
      <div
        style={{
          backgroundImage: `url("${hotelBg}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center right',
          backgroundRepeat: 'no-repeat',
          borderRadius: '20px',
          height: '210px',
          padding: '28px 36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
          marginBottom: '14px',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#8D0E17', letterSpacing: '0.01em' }}>
          Hotel &amp; FnB Donor Portal
        </div>
        <h1
          style={{
            fontSize: '34px',
            fontWeight: 800,
            color: '#8D0E17',
            margin: '4px 0 6px 0',
            lineHeight: 1.15
          }}
        >
          {(donorUser?.organization_name && donorUser.organization_name !== donorUser.name ? donorUser.organization_name : null) ||
           listings?.find(l => l.hotel_name && l.hotel_name !== donorUser?.name && l.hotel_name !== 'Hotel Donor')?.hotel_name ||
           donorUser?.organization_name ||
           'Hotel Jaya Sentosa'}
        </h1>
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#3C0000' }}>
          PIC: {donorUser?.name || 'Budi'}
        </div>
      </div>

      {/* 2. Two Metric Badges matching mockup */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '14px',
          marginBottom: '16px'
        }}
      >
        <div
          style={{
            backgroundColor: '#FF7700',
            borderRadius: '12px',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(255, 119, 0, 0.3)'
          }}
        >
          <span style={{ fontSize: '36px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1 }}>
            {listings.length}
          </span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
            Posted Batches
          </span>
        </div>

        <div
          style={{
            backgroundColor: '#FF7700',
            borderRadius: '12px',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(255, 119, 0, 0.3)'
          }}
        >
          <span style={{ fontSize: '36px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1 }}>
            {matchedCount}
          </span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
            Matched
          </span>
        </div>
      </div>

      {/* 3. Log Food Card matching mockup */}
      <div
        style={{
          backgroundColor: '#FFFBC6',
          borderRadius: '20px',
          padding: '28px 32px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
          marginBottom: '28px',
          color: '#3C0000'
        }}
      >
        <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#8D0E17', margin: 0 }}>
          Log Food
        </h2>
        <div style={{ height: '2px', backgroundColor: '#EADFAD', margin: '14px 0 22px 0' }} />

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#8D0E17', marginBottom: '6px' }}>
              Food Title
            </label>
            <input
              type="text"
              value={foodTitle}
              onChange={e => setFoodTitle(e.target.value)}
              placeholder="e.g. Nasi Box Ayam Bakar"
              required
              style={{
                width: '100%',
                height: '42px',
                padding: '0 14px',
                borderRadius: '8px',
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

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#8D0E17', marginBottom: '6px' }}>
              Dietary
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['Halal', 'Non-Vegetarian', 'Vegetarian'].map(tag => {
                const isSelected = dietaryTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: isSelected ? '1.5px solid #FF7700' : '1.5px solid #DADADA',
                      backgroundColor: isSelected ? '#FF7700' : '#FFFFFF',
                      color: isSelected ? '#FFFFFF' : '#3C0000',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Details row: Category, Date, Weight, Portions, Hours */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#8D0E17', marginBottom: '4px' }}>
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                style={{
                  width: '100%',
                  height: '40px',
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
              >
                <option value="Protein & Carbs">Protein &amp; Carbs</option>
                <option value="Vegetarian & Fiber">Vegetarian &amp; Fiber</option>
                <option value="Bakery & Pastries">Bakery &amp; Pastries</option>
                <option value="Fresh Produce & Fruit">Fresh Produce &amp; Fruit</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#8D0E17', marginBottom: '4px' }}>
                Batch Date
              </label>
              <input
                type="date"
                value={batchDate}
                onChange={e => setBatchDate(e.target.value)}
                required
                style={{
                  width: '100%',
                  height: '40px',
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
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#8D0E17', marginBottom: '4px' }}>
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                value={weightKg}
                onChange={e => setWeightKg(e.target.value)}
                required
                style={{
                  width: '100%',
                  height: '40px',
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
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#8D0E17', marginBottom: '4px' }}>
                Portions (servings)
              </label>
              <input
                type="number"
                min="1"
                value={portionCount}
                onChange={e => setPortionCount(e.target.value)}
                required
                style={{
                  width: '100%',
                  height: '40px',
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
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#8D0E17', marginBottom: '4px' }}>
                Cooked (Hrs Ago)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={cookedHoursAgo}
                onChange={e => setCookedHoursAgo(e.target.value)}
                required
                style={{
                  width: '100%',
                  height: '40px',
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
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#8D0E17', marginBottom: '4px' }}>
                Safe Window (Hrs Left)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={expiryInHours}
                onChange={e => setExpiryInHours(e.target.value)}
                required
                style={{
                  width: '100%',
                  height: '40px',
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
          </div>

          <button
            type="submit"
            disabled={isAiNegotiating}
            style={{
              width: '100%',
              height: '48px',
              backgroundColor: '#FF7700',
              color: '#FFFFFF',
              borderRadius: '10px',
              border: 'none',
              fontFamily: "'Poppins', sans-serif",
              fontSize: '15px',
              fontWeight: 700,
              cursor: isAiNegotiating ? 'not-allowed' : 'pointer',
              marginTop: '10px',
              boxShadow: '0 4px 14px rgba(255, 119, 0, 0.35)',
              transition: 'opacity 0.2s'
            }}
          >
            {isAiNegotiating ? 'Running OSRM + LangGraph Matching Agent...' : 'Submit'}
          </button>
        </form>

        {/* LangGraph Agent Decision Trace */}
        {lastAgentResult && (
          <div
            style={{
              marginTop: '20px',
              padding: '14px 16px',
              borderRadius: '10px',
              backgroundColor: lastAgentResult.status === 'success' ? '#F0FDF4' : '#FFFBEB',
              border: `1px solid ${lastAgentResult.status === 'success' ? '#BBF7D0' : '#FDE68A'}`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              {lastAgentResult.status === 'success' ? (
                <Sparkles style={{ width: '16px', height: '16px', color: '#16A34A' }} />
              ) : (
                <AlertTriangle style={{ width: '16px', height: '16px', color: '#D97706' }} />
              )}
              <strong style={{ fontSize: '13px', color: lastAgentResult.status === 'success' ? '#15803D' : '#B45309' }}>
                LangGraph Agent Decision Trace ({lastAgentResult.status})
              </strong>
            </div>

            {Array.isArray(lastAgentResult.logs) && lastAgentResult.logs.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: '#4B5563', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {lastAgentResult.logs.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* 4. Surplus History Table in matching card below Log Food */}
      {(() => {
        let displayList = [...listings];
        if (statusFilter !== 'all') {
          displayList = displayList.filter(item => {
            const st = item.status || 'Pending';
            if (statusFilter === 'Matched') return st === 'Matched';
            if (statusFilter === 'Delivered') return st === 'Delivered';
            if (statusFilter === 'Available') return st === 'Pending' || st === 'Available';
            return true;
          });
        }
        displayList.sort((a, b) => {
          const timeA = new Date(a.created_at || a.batch_date || 0).getTime();
          const timeB = new Date(b.created_at || b.batch_date || 0).getTime();
          return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
        });

        return (
          <div
            style={{
              backgroundColor: '#FFFBC6',
              borderRadius: '20px',
              padding: '28px 32px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
              marginBottom: '28px',
              color: '#3C0000'
            }}
          >
            {/* Header + Filter & Sort Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '20px', borderBottom: '2px solid #EADFAD', paddingBottom: '16px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#8D0E17', margin: 0, flexShrink: 0 }}>
                Surplus Listings History
              </h2>

              {/* Controls: Filter & Sort */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                {/* Filter Pills */}
                <div style={{ display: 'flex', gap: '4px', backgroundColor: '#FFFFFF', padding: '4px', borderRadius: '10px', border: '1.5px solid #DADADA' }}>
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'Matched', label: 'Matched' },
                    { id: 'Delivered', label: 'Delivered' },
                    { id: 'Available', label: 'Available' }
                  ].map(f => {
                    const isActive = statusFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatusFilter(f.id)}
                        style={{
                          border: 'none',
                          borderRadius: '6px',
                          padding: '5px 12px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: "'Poppins', sans-serif",
                          backgroundColor: isActive ? '#FF7700' : 'transparent',
                          color: isActive ? '#FFFFFF' : '#8D0E17',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                {/* Sort Toggle with fixed width so position never shifts */}
                <button
                  type="button"
                  onClick={() => setSortOrder(prev => (prev === 'desc' ? 'asc' : 'desc'))}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    width: '150px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid #8D0E17',
                    backgroundColor: '#FFFBC6',
                    color: '#8D0E17',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: "'Poppins', sans-serif",
                    flexShrink: 0
                  }}
                >
                  <span>Sort:</span>
                  <span style={{ color: '#FF7700' }}>{sortOrder === 'desc' ? 'Descending ↓' : 'Ascending ↑'}</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1.5px solid #DADADA', color: '#8D0E17', fontSize: '12px' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 800, width: '50px' }}>No.</th>
                    <th style={{ padding: '10px 12px', fontWeight: 800 }}>Date &amp; Item</th>
                    <th style={{ padding: '10px 12px', fontWeight: 800 }}>Amount</th>
                    <th style={{ padding: '10px 12px', fontWeight: 800 }}>Cutoff</th>
                    <th style={{ padding: '10px 12px', fontWeight: 800 }}>Status</th>
                    <th style={{ padding: '10px 12px', fontWeight: 800 }}>Destination Beneficiary</th>
                    <th style={{ padding: '10px 12px', fontWeight: 800 }}>Match PIN</th>
                  </tr>
                </thead>
                <tbody>
                  {displayList.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '28px 12px', textAlign: 'center', color: '#757575' }}>
                        No surplus batches found for filter "<strong>{statusFilter}</strong>".
                      </td>
                    </tr>
                  ) : (
                    displayList.map((item, idx) => {
                      const st = item.status || 'Pending';
                      let statusBg = '#FFA34B';
                      let statusColor = '#FFFFFF';
                      if (st === 'Matched') {
                        statusBg = '#FF7700';
                        statusColor = '#FFFFFF';
                      } else if (st === 'Delivered') {
                        statusBg = '#8D0E17';
                        statusColor = '#FFFFFF';
                      } else if (st === 'Pending' || st === 'Available') {
                        statusBg = '#FFFBC6';
                        statusColor = '#8D0E17';
                      }

                      const entryNumber = String(idx + 1).padStart(2, '0');

                      return (
                        <tr key={item.id || idx} style={{ borderBottom: idx === displayList.length - 1 ? 'none' : '1px solid #EADFAD' }}>
                          {/* No. Column */}
                          <td style={{ padding: '12px', fontWeight: 800, color: '#8D0E17' }}>
                            #{entryNumber}
                          </td>

                          {/* Date & Item */}
                          <td style={{ padding: '12px' }}>
                            <strong style={{ color: '#000000', display: 'block', fontSize: '13.5px' }}>{item.food_title}</strong>
                            <span style={{ fontSize: '11px', color: '#757575' }}>
                              {item.batch_date || todayStr} &bull; {item.category}
                            </span>
                          </td>

                          {/* Amount */}
                          <td style={{ padding: '12px' }}>
                            <strong style={{ color: '#000000' }}>{item.weight_kg} kg</strong>{' '}
                            <span style={{ color: '#757575', fontSize: '11.5px' }}>({item.portion_count} svgs)</span>
                          </td>

                          {/* Cutoff */}
                          <td style={{ padding: '12px', color: '#8D0E17', fontWeight: 600 }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Clock style={{ width: '13px', height: '13px' }} />
                              {getRemainingHours(item.expiration_time)}h
                            </span>
                          </td>

                          {/* Status Badge using strict palette */}
                          <td style={{ padding: '12px' }}>
                            <span
                              style={{
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                backgroundColor: statusBg,
                                color: statusColor,
                                border: st === 'Pending' || st === 'Available' ? '1.5px solid #8D0E17' : 'none',
                                display: 'inline-block'
                              }}
                            >
                              {st}
                            </span>
                          </td>

                          {/* Destination */}
                          <td style={{ padding: '12px', color: '#3C0000' }}>
                            {item.matched_beneficiary ? (
                              <div>
                                <strong style={{ color: '#000000', display: 'block' }}>{item.matched_beneficiary}</strong>
                                {item.beneficiary_address && (
                                  <span style={{ fontSize: '11px', color: '#757575', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                    <MapPin style={{ width: '11px', height: '11px' }} />
                                    {item.beneficiary_address}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span style={{ color: '#757575' }}>Unmatched</span>
                            )}
                          </td>

                          {/* Match PIN */}
                          <td style={{ padding: '12px' }}>
                            {item.verification_pin ? (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  backgroundColor: '#FFFFFF',
                                  border: '1.5px solid #FF7700',
                                  fontWeight: 700,
                                  color: '#FF7700'
                                }}
                              >
                                <KeyRound style={{ width: '12px', height: '12px' }} />
                                {item.verification_pin}
                              </span>
                            ) : (
                              <span style={{ color: '#757575' }}>&mdash;</span>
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
        );
      })()}
    </div>
  );
}
