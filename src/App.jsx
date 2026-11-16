import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import DonorPortal from './components/DonorPortal';
import ShelterPortal from './components/ShelterPortal';
import CourierPortal from './components/CourierPortal';
import ImpactDashboard from './components/ImpactDashboard';
import AuthModal from './components/AuthModal';
import { getStoredUser, clearStoredSession } from './services/auth';
import {
  checkBackendHealth,
  fetchListingsFromBackend,
  createListingOnBackend,
  fetchBeneficiariesFromBackend,
  saveBeneficiaryConstraintsOnBackend,
  fetchDeliveriesFromBackend,
  updateDeliveryStatusOnBackend,
  createImpactLogOnBackend
} from './services/api';
import { 
  INITIAL_BENEFICIARIES, 
  INITIAL_LISTINGS, 
  INITIAL_DISPATCH, 
  INITIAL_IMPACT_METRICS 
} from './data/mockData';
import confetti from 'canvas-confetti';

const ROLE_ALLOWED_TABS = {
  Donor: ['donor', 'impact'],
  Beneficiary: ['shelter'],
  Courier: ['courier']
};

function generatePinFromSeed(seedStr) {
  let hash = 0;
  const str = String(seedStr || Date.now());
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 9000;
  }
  return String(1000 + Math.abs(hash));
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [backendOnline, setBackendOnline] = useState(false);

  const allowedTabs = useMemo(() => {
    if (!currentUser?.role) return [];
    return ROLE_ALLOWED_TABS[currentUser.role] || [];
  }, [currentUser]);

  const [requestedPortal, setRequestedPortal] = useState('donor');

  const activePortal = useMemo(() => {
    if (allowedTabs.length === 0) return null;
    return allowedTabs.includes(requestedPortal) ? requestedPortal : allowedTabs[0];
  }, [allowedTabs, requestedPortal]);

  const [listings, setListings] = useState(INITIAL_LISTINGS);
  const [beneficiaries, setBeneficiaries] = useState(INITIAL_BENEFICIARIES);
  const [dispatch, setDispatch] = useState(INITIAL_DISPATCH);
  const [impactMetrics, setImpactMetrics] = useState(INITIAL_IMPACT_METRICS);
  const [isAiNegotiating, setIsAiNegotiating] = useState(false);
  const [lastAgentResult, setLastAgentResult] = useState(null);
  const [activePin, setActivePin] = useState(() => {
    return localStorage.getItem('replate_active_handover_pin') || generatePinFromSeed('init-8492');
  });

  const updateHandoverPin = (newPin) => {
    setActivePin(newPin);
    try {
      localStorage.setItem('replate_active_handover_pin', newPin);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    let active = true;
    async function syncBackend() {
      const health = await checkBackendHealth();
      if (!active) return;
      setBackendOnline(health.online);

      if (!health.online || !currentUser) return;

      const [remoteListings, remoteBeneficiaries, remoteDeliveries] = await Promise.all([
        fetchListingsFromBackend(),
        fetchBeneficiariesFromBackend(),
        fetchDeliveriesFromBackend()
      ]);

      if (!active) return;

      if (Array.isArray(remoteListings)) {
        setListings(remoteListings);
      }
      if (Array.isArray(remoteBeneficiaries) && remoteBeneficiaries.length > 0) {
        setBeneficiaries(remoteBeneficiaries);
      }
      if (Array.isArray(remoteDeliveries) && remoteDeliveries.length > 0) {
        const activeDisp =
          remoteDeliveries.find(d => d.delivery_status !== 'Delivered') ||
          remoteDeliveries[remoteDeliveries.length - 1];
        const derivedPin = localStorage.getItem('replate_active_handover_pin') || generatePinFromSeed(activeDisp.id);
        setActivePin(derivedPin);
        setDispatch(prev => ({
          ...prev,
          ...activeDisp,
          distance_km: activeDisp.estimated_distance_km ?? prev.distance_km,
          eta_mins: activeDisp.estimated_duration_mins ?? prev.eta_mins,
          qr_code_pin: derivedPin
        }));
      }
    }
    syncBackend();
    return () => { active = false; };
  }, [currentUser]);

  const donorListings = useMemo(() => {
    if (!currentUser || currentUser.role !== 'Donor') return [];
    return listings.filter(l => l.donor_id === currentUser.id);
  }, [listings, currentUser]);

  const currentShelterConstraints = useMemo(() => {
    if (!currentUser || currentUser.role !== 'Beneficiary') return null;
    const found = beneficiaries.find(b => b.beneficiary_id === currentUser.id || b.id === currentUser.id);
    return {
      beneficiary_id: currentUser.id,
      requires_halal: currentUser.requires_halal ?? true,
      requires_vegetarian: currentUser.requires_vegetarian ?? false,
      max_capacity_servings: currentUser.max_capacity_servings ?? 50,
      operating_hours: currentUser.operating_hours || '08:00 - 20:00',
      ...(found || {}),
      pin: activePin
    };
  }, [beneficiaries, currentUser, activePin]);

  const shelterAssignedBatches = useMemo(() => {
    if (!currentUser || currentUser.role !== 'Beneficiary') return [];
    const orgName = (currentUser.organization_name || '').toLowerCase();
    return listings.filter(
      l =>
        (l.status === 'Matched' || l.status === 'Delivered') &&
        (!l.matched_beneficiary || (orgName && l.matched_beneficiary.toLowerCase().includes(orgName)))
    );
  }, [listings, currentUser]);

  // Mirrors backend app/agents/nodes.py rules if local evaluation is needed
  const evaluateLocalAgentMatch = (payload) => {
    const expMs = Date.parse(payload.expiration_time);
    const remainingHours = (expMs - Date.now()) / 3600000;
    const estimatedEtaHours = 0.75; // 45 mins default transit buffer
    const logs = [
      `Berhasil ambil data listing '${payload.food_title}' & ${beneficiaries.length} kandidat panti.`
    ];

    if (remainingHours <= estimatedEtaHours) {
      logs.push(`REJECTED: Makanan hampir kadaluwarsa! Sisa waktu: ${remainingHours.toFixed(2)} jam (ETA: ${estimatedEtaHours} jam).`);
      return { status: 'expired_risk', matchedShelter: null, logs };
    }

    logs.push(`PASSED TEMPORAL CHECK: Sisa waktu ${remainingHours.toFixed(2)} jam > ETA ${estimatedEtaHours} jam.`);

    const catLower = (payload.category || '').toLowerCase();
    const titleLower = (payload.food_title || '').toLowerCase();
    const isExplicitlyNonHalal = ['non-halal', 'non halal', 'babi', 'pork', 'lard', 'bacon'].some(
      w => catLower.includes(w) || titleLower.includes(w)
    );
    const isFoodHalal =
      !isExplicitlyNonHalal &&
      ['halal', 'protein', 'bakery', 'fruit'].some(w => catLower.includes(w));
    const isFoodVeggie = ['veggie', 'vegetarian', 'fruit'].some(w => catLower.includes(w));

    const eligible = beneficiaries
      .filter(s => {
        if (s.requires_halal && !isFoodHalal) return false;
        if (s.requires_vegetarian && !isFoodVeggie) return false;
        return (s.max_capacity_servings || 0) > 0;
      })
      .map(s => ({
        ...s,
        resolvedName: s.user_profiles?.organization_name || s.organization_name || 'Panti Penerima',
        score: Math.min((payload.portion_count || 0) / s.max_capacity_servings, 1.0) * 100
      }))
      .sort((a, b) => b.score - a.score);

    if (eligible.length === 0) {
      logs.push('REJECTED: Tidak ada panti yang cocok dengan kriteria gizi/halal/kapasitas.');
      return { status: 'no_match_found', matchedShelter: null, logs };
    }

    const best = eligible[0];
    logs.push(`MATCH SUCCESS: Matched dengan '${best.resolvedName}' (Skor: ${best.score.toFixed(1)}).`);
    return { status: 'success', matchedShelter: best, logs };
  };

  const handleAddListing = async (newListingData = null) => {
    if (!currentUser || currentUser.role !== 'Donor') return;
    setIsAiNegotiating(true);

    const nowMs = Date.now();
    const payload = newListingData || {
      donor_id: currentUser.id,
      hotel_name: currentUser.organization_name || currentUser.name,
      food_title: 'Nasi Box Ayam Bakar (Halal)',
      category: 'Protein & Carbs (Halal)',
      weight_kg: 15.4,
      portion_count: 30,
      cooked_time: new Date(nowMs - 3600000).toISOString(),
      expiration_time: new Date(nowMs + 3 * 3600000).toISOString(),
      dietary_tags: ['Halal', 'Non-Vegetarian']
    };

    const backendRes = await createListingOnBackend({
      donor_id: payload.donor_id,
      food_title: payload.food_title,
      category: payload.category,
      weight_kg: payload.weight_kg,
      portion_count: payload.portion_count,
      cooked_time: payload.cooked_time,
      expiration_time: payload.expiration_time
    });

    if (backendRes.success && backendRes.data) {
      const created = backendRes.data;
      const agentRes = backendRes.agent_matching;
      setLastAgentResult(agentRes);

      const isMatched = agentRes?.status === 'success';
      const matchedShelterObj = beneficiaries.find(
        b => (b.beneficiary_id || b.id) === agentRes?.matched_shelter_id
      );
      const matchedName = isMatched
        ? matchedShelterObj?.user_profiles?.organization_name ||
          matchedShelterObj?.organization_name ||
          'Matched Partner Shelter'
        : null;

      setListings(prev => [
        {
          ...created,
          status: isMatched ? 'Matched' : 'Pending',
          hotel_name: payload.hotel_name,
          matched_beneficiary: matchedName
        },
        ...prev
      ]);

      if (isMatched && agentRes?.dispatch) {
        const nextPin = generatePinFromSeed(agentRes.dispatch.id || Date.now());
        updateHandoverPin(nextPin);
        setDispatch(prev => ({
          ...prev,
          ...agentRes.dispatch,
          food_item: `${payload.food_title} (${payload.portion_count} portions)`,
          weight_kg: payload.weight_kg,
          distance_km: agentRes.dispatch.estimated_distance_km ?? prev.distance_km,
          eta_mins: agentRes.dispatch.estimated_duration_mins ?? prev.eta_mins,
          qr_code_pin: nextPin
        }));
      }

      setIsAiNegotiating(false);
      if (isMatched) {
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.5 } });
      }
      return;
    }

    // Rule-accurate local evaluation when backend is offline or rejects unseeded UUIDs
    setTimeout(() => {
      const evalResult = evaluateLocalAgentMatch(payload);
      const isMatched = evalResult.status === 'success';
      const matchedName = evalResult.matchedShelter?.resolvedName || null;

      const localItem = {
        id: `list-${Date.now()}`,
        donor_id: currentUser.id,
        hotel_name: currentUser.organization_name || currentUser.name,
        food_title: payload.food_title,
        category: payload.category,
        weight_kg: payload.weight_kg,
        portion_count: payload.portion_count,
        cooked_time: payload.cooked_time,
        expiration_time: payload.expiration_time,
        status: isMatched ? 'Matched' : 'Pending',
        matched_beneficiary: matchedName,
        created_at: new Date().toISOString()
      };

      setListings(prev => [localItem, ...prev]);
      setLastAgentResult({
        status: evalResult.status,
        logs: evalResult.logs
      });

      if (isMatched) {
        const nextPin = generatePinFromSeed(localItem.id);
        updateHandoverPin(nextPin);
        setDispatch(prev => ({
          ...prev,
          pickup_address: localItem.hotel_name,
          delivery_address: matchedName,
          food_item: `${payload.food_title} (${payload.portion_count} portions)`,
          weight_kg: payload.weight_kg,
          delivery_status: 'Assigned',
          qr_code_pin: nextPin
        }));
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.5 } });
      }

      setIsAiNegotiating(false);
    }, 600);
  };

  const handleCompleteDelivery = async (dispatchId) => {
    const targetId = dispatchId || dispatch?.id;
    const rescuedKg = Number(dispatch?.weight_kg) || 15.4;
    const carbonOffsetKg = Number((rescuedKg * 2.5).toFixed(2));

    await updateDeliveryStatusOnBackend(targetId, 'Delivered', currentUser?.id);
    await createImpactLogOnBackend({
      dispatch_id: String(targetId).startsWith('disp-') ? null : targetId,
      weight_rescued_kg: rescuedKg,
      carbon_offset_kg: carbonOffsetKg
    });

    setDispatch(prev => ({
      ...prev,
      delivery_status: 'Delivered',
      eta_mins: 0
    }));

    setImpactMetrics(prev => ({
      ...prev,
      total_food_saved_kg: prev.total_food_saved_kg + rescuedKg,
      total_meals_served: prev.total_meals_served + Math.round(rescuedKg * 2),
      co2_avoided_kg: prev.co2_avoided_kg + carbonOffsetKg
    }));
  };

  const handleUpdatePreferences = async (prefs) => {
    await saveBeneficiaryConstraintsOnBackend(prefs);
    setBeneficiaries(prev => {
      const exists = prev.some(b => (b.beneficiary_id || b.id) === prefs.beneficiary_id);
      if (exists) {
        return prev.map(b =>
          (b.beneficiary_id || b.id) === prefs.beneficiary_id ? { ...b, ...prefs } : b
        );
      }
      return [...prev, prefs];
    });
  };

  const handleRegeneratePin = () => {
    const rotated = generatePinFromSeed(`${currentUser?.id}-${Date.now()}`);
    updateHandoverPin(rotated);
    setDispatch(prev => ({ ...prev, qr_code_pin: rotated }));
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    const tabs = ROLE_ALLOWED_TABS[user.role] || [];
    if (tabs.length > 0) setRequestedPortal(tabs[0]);
  };

  const handleLogout = () => {
    clearStoredSession();
    setCurrentUser(null);
    setLastAgentResult(null);
  };

  if (!currentUser) {
    return (
      <AuthModal
        isOpen={true}
        blocking={true}
        initialMode="login"
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  const donorComputedMetrics = useMemo(() => {
    const rescued = donorListings.filter(l => l.status === 'Matched' || l.status === 'Delivered' || l.status === 'Completed');
    const addedKg = rescued.reduce((sum, item) => sum + (Number(item.weight_kg) || 0), 0);
    const addedMeals = rescued.reduce((sum, item) => sum + (Number(item.portion_count) || 0), 0);
    return {
      ...impactMetrics,
      total_food_saved_kg: impactMetrics.total_food_saved_kg + addedKg,
      total_meals_served: impactMetrics.total_meals_served + addedMeals,
      co2_avoided_kg: impactMetrics.co2_avoided_kg + addedKg * 2.5
    };
  }, [impactMetrics, donorListings]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-page)' }}>
      <Navbar
        activePortal={activePortal}
        setActivePortal={setRequestedPortal}
        onTriggerAiDemo={() => handleAddListing()}
        currentUser={currentUser}
        onLogout={handleLogout}
        backendOnline={backendOnline}
      />

      <main className="app-container" style={{ flex: 1, paddingBottom: '48px' }}>
        {activePortal === 'donor' && currentUser.role === 'Donor' && (
          <DonorPortal
            donorUser={currentUser}
            listings={donorListings}
            onAddListing={handleAddListing}
            isAiNegotiating={isAiNegotiating}
            lastAgentResult={lastAgentResult}
          />
        )}

        {activePortal === 'shelter' && currentUser.role === 'Beneficiary' && (
          <ShelterPortal
            beneficiaryUser={currentUser}
            shelterConstraints={currentShelterConstraints}
            claimedBatches={shelterAssignedBatches}
            onUpdatePreferences={handleUpdatePreferences}
            onVerifyHandover={() => {
              handleCompleteDelivery();
              handleRegeneratePin();
            }}
            onRegeneratePin={handleRegeneratePin}
          />
        )}

        {activePortal === 'courier' && currentUser.role === 'Courier' && (
          <CourierPortal
            courierUser={currentUser}
            dispatch={{ ...dispatch, qr_code_pin: activePin }}
            onCompleteDelivery={handleCompleteDelivery}
          />
        )}

        {activePortal === 'impact' && currentUser.role === 'Donor' && (
          <ImpactDashboard
            metrics={donorComputedMetrics}
            hotelName={currentUser.organization_name || currentUser.name}
          />
        )}
      </main>

      <footer style={{ backgroundColor: 'transparent', borderTop: '1px solid var(--border-subtle)', padding: '24px 0', fontSize: '12px', color: 'var(--text-muted)' }}>
        <div className="app-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>rePlate</strong> &mdash; Food Surplus Redistribution Platform
          </div>
          <div>
            Universitas Indonesia &bull; Fakultas Teknik &bull; Group 12 (2026)
          </div>
        </div>
      </footer>
    </div>
  );
}