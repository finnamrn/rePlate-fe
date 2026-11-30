import React, { useState, useEffect, useMemo } from 'react';
import { Sun, Moon } from 'lucide-react';
import Navbar from './components/Navbar';
import DonorPortal from './components/DonorPortal';
import ShelterPortal from './components/ShelterPortal';
import CourierPortal from './components/CourierPortal';
import ImpactDashboard from './components/ImpactDashboard';
import AdminPortal from './components/AdminPortal';
import AuthModal from './components/AuthModal';
import FloatingFoodBackground from './components/FloatingFoodBackground';
import ErrorBoundary from './components/ErrorBoundary';
import { getStoredUser, clearStoredSession, normalizeCanonicalRole } from './services/auth';
import {
  checkBackendHealth,
  fetchListingsFromBackend,
  createListingOnBackend,
  fetchBeneficiariesFromBackend,
  saveBeneficiaryConstraintsOnBackend,
  fetchDeliveriesFromBackend,
  updateDeliveryStatusOnBackend,
  createImpactLogOnBackend,
  fetchUserProfileFromBackend
} from './services/api';
import confetti from 'canvas-confetti';

const SHARED_LISTINGS_KEY = 'replate_shared_listings';
const SHARED_BENEFICIARIES_KEY = 'replate_shared_beneficiaries';
const SHARED_DISPATCHES_KEY = 'replate_shared_dispatches';
const REGISTRY_USERS_KEY = 'replate_registered_users';

const ROLE_ALLOWED_TABS = {
  Donor: ['donor', 'impact'],
  Beneficiary: ['shelter'],
  Courier: ['courier'],
  Admin: ['admin']
};

function readSharedArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSharedArray(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify(arr));
  } catch {
    // Ignore storage quota errors
  }
}

function haversineKm(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return 8.0;
  const r = 6371.0;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function generateUniqueMatchPin() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [backendOnline, setBackendOnline] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('replate_theme') || 'dark');

  useEffect(() => {
    localStorage.setItem('replate_theme', theme);
    document.body.style.backgroundColor = theme === 'dark' ? '#3C0000' : '#FFFFFF';
    document.body.style.transition = 'background-color 0.25s ease';
  }, [theme]);

  const canonicalRole = useMemo(() => {
    if (!currentUser?.role) return null;
    return normalizeCanonicalRole(currentUser.role);
  }, [currentUser]);

  const allowedTabs = useMemo(() => {
    if (!canonicalRole) return [];
    return ROLE_ALLOWED_TABS[canonicalRole] || [];
  }, [canonicalRole]);

  const [requestedPortal, setRequestedPortal] = useState('donor');

  const activePortal = useMemo(() => {
    if (allowedTabs.length === 0) return null;
    return allowedTabs.includes(requestedPortal) ? requestedPortal : allowedTabs[0];
  }, [allowedTabs, requestedPortal]);

  const [listings, setListings] = useState(() => readSharedArray(SHARED_LISTINGS_KEY));
  const [beneficiaries, setBeneficiaries] = useState(() => readSharedArray(SHARED_BENEFICIARIES_KEY));
  const [dispatches, setDispatches] = useState(() => readSharedArray(SHARED_DISPATCHES_KEY));
  const [isAiNegotiating, setIsAiNegotiating] = useState(false);
  const [lastAgentResult, setLastAgentResult] = useState(null);

  const syncListingsState = (updater) => {
    setListings(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeSharedArray(SHARED_LISTINGS_KEY, next);
      return next;
    });
  };

  const syncBeneficiariesState = (updater) => {
    setBeneficiaries(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeSharedArray(SHARED_BENEFICIARIES_KEY, next);
      return next;
    });
  };

  const syncDispatchesState = (updater) => {
    setDispatches(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeSharedArray(SHARED_DISPATCHES_KEY, next);
      return next;
    });
  };

  // Merge any locally registered Beneficiary accounts into shared beneficiaries list
  const getMergedBeneficiaries = (remoteList = []) => {
    const localSaved = readSharedArray(SHARED_BENEFICIARIES_KEY);
    const localUsers = readSharedArray(REGISTRY_USERS_KEY).filter(
      u => normalizeCanonicalRole(u.role) === 'Beneficiary'
    );

    const map = new Map();
    localUsers.forEach(u => {
      map.set(u.id, {
        id: u.id,
        beneficiary_id: u.id,
        organization_name: u.organization_name || u.name,
        full_name: u.name,
        address: u.address || 'Jakarta',
        latitude: u.latitude ?? -6.2889,
        longitude: u.longitude ?? 106.7963,
        requires_halal: true,
        requires_vegetarian: false,
        max_capacity_servings: 50,
        operating_hours: '08:00 - 20:00'
      });
    });
    localSaved.forEach(b => {
      const key = b.beneficiary_id || b.id;
      map.set(key, { ...(map.get(key) || {}), ...b });
    });
    remoteList.forEach(b => {
      const key = b.beneficiary_id || b.id;
      const prof = b.user_profiles || {};
      const orgName = prof.organization_name || b.organization_name || map.get(key)?.organization_name;
      const addr = prof.address || b.address || map.get(key)?.address || 'Jakarta';
      const lat = prof.latitude ?? b.latitude ?? map.get(key)?.latitude ?? -6.2889;
      const lng = prof.longitude ?? b.longitude ?? map.get(key)?.longitude ?? 106.7963;
      map.set(key, {
        ...(map.get(key) || {}),
        ...b,
        organization_name: orgName,
        address: addr,
        latitude: lat,
        longitude: lng
      });
    });
    return Array.from(map.values());
  };

  useEffect(() => {
    let active = true;
    async function syncAllData() {
      const health = await checkBackendHealth();
      if (!active) return;
      setBackendOnline(health.online);

      if (!currentUser) return;

      if (!health.online) {
        syncListingsState(readSharedArray(SHARED_LISTINGS_KEY));
        syncBeneficiariesState(getMergedBeneficiaries([]));
        syncDispatchesState(readSharedArray(SHARED_DISPATCHES_KEY));
        return;
      }

      const [remoteListings, remoteBeneficiaries, remoteDeliveries] = await Promise.all([
        fetchListingsFromBackend(),
        fetchBeneficiariesFromBackend(),
        fetchDeliveriesFromBackend()
      ]);

      if (!active) return;

      if (Array.isArray(remoteListings) && remoteListings.length > 0) {
        syncListingsState(remoteListings);
      } else {
        syncListingsState(readSharedArray(SHARED_LISTINGS_KEY));
      }

      syncBeneficiariesState(getMergedBeneficiaries(Array.isArray(remoteBeneficiaries) ? remoteBeneficiaries : []));

      if (Array.isArray(remoteDeliveries) && remoteDeliveries.length > 0) {
        syncDispatchesState(remoteDeliveries);
      } else {
        syncDispatchesState(readSharedArray(SHARED_DISPATCHES_KEY));
      }

      if (currentUser?.id && (!currentUser.organization_name || currentUser.organization_name === currentUser.name)) {
        const userProf = await fetchUserProfileFromBackend(currentUser.id);
        const orgName = userProf?.organization_name;
        if (orgName && orgName !== currentUser.name) {
          const updated = { ...currentUser, organization_name: orgName };
          setCurrentUser(updated);
          localStorage.setItem('replate_current_user', JSON.stringify(updated));
        }
      }
    }
    syncAllData();
    return () => { active = false; };
  }, [currentUser]);

  const donorListings = useMemo(() => {
    if (!currentUser || canonicalRole !== 'Donor') return [];
    const ids = new Set([currentUser.profile_id, currentUser.id].filter(Boolean));
    return listings.filter(l => ids.has(l.donor_id) || ids.has(l.donor_profile_id));
  }, [listings, currentUser, canonicalRole]);

  const currentShelterConstraints = useMemo(() => {
    if (!currentUser || canonicalRole !== 'Beneficiary') return null;
    const profileIds = new Set([currentUser.profile_id, currentUser.id].filter(Boolean));
    const found = beneficiaries.find(b => profileIds.has(b.beneficiary_id) || profileIds.has(b.id));
    return {
      beneficiary_id: currentUser.profile_id || currentUser.id,
      organization_name: found?.organization_name || found?.user_profiles?.organization_name || currentUser.organization_name,
      requires_halal: true,
      requires_vegetarian: false,
      max_capacity_servings: 50,
      operating_hours: '08:00 - 20:00',
      ...(found || {})
    };
  }, [beneficiaries, currentUser, canonicalRole]);

  // Auto-heal currentUser.organization_name if corrupted to personal name
  useEffect(() => {
    if (!currentUser) return;

    const localUsers = readSharedArray(REGISTRY_USERS_KEY);
    const localMatch = localUsers.find(
      u => u.email?.toLowerCase() === currentUser.email?.toLowerCase() || u.id === currentUser.id
    );

    let realOrg = null;

    if (canonicalRole === 'Beneficiary') {
      const profileIds = new Set([currentUser.profile_id, currentUser.id].filter(Boolean));
      const match = beneficiaries.find(b => profileIds.has(b.beneficiary_id) || profileIds.has(b.id));
      realOrg = match?.organization_name || match?.user_profiles?.organization_name || localMatch?.organization_name;
    } else if (canonicalRole === 'Donor') {
      const ids = new Set([currentUser.profile_id, currentUser.id].filter(Boolean));
      const listingMatch = listings.find(l => (ids.has(l.donor_id) || ids.has(l.donor_profile_id)) && l.hotel_name && l.hotel_name !== currentUser.name);
      realOrg = localMatch?.organization_name || listingMatch?.hotel_name;
    }

    if (realOrg && realOrg !== currentUser.name && (currentUser.organization_name === currentUser.name || !currentUser.organization_name)) {
      const updated = { ...currentUser, organization_name: realOrg };
      setCurrentUser(updated);
      localStorage.setItem('replate_current_user', JSON.stringify(updated));
    }
  }, [beneficiaries, listings, currentUser, canonicalRole]);

  const shelterAssignedBatches = useMemo(() => {
    if (!currentUser || canonicalRole !== 'Beneficiary') return [];
    const orgName = (currentUser.organization_name || '').trim().toLowerCase();
    const profileIds = new Set([currentUser.profile_id, currentUser.id].filter(Boolean));
    return listings.filter(l => {
      if (l.status !== 'Matched' && l.status !== 'Delivered') return false;
      if (l.matched_beneficiary_id && profileIds.has(l.matched_beneficiary_id)) return true;
      if (l.matched_beneficiary_user_id && l.matched_beneficiary_user_id === currentUser.id) return true;
      const targetName = (l.matched_beneficiary || '').trim().toLowerCase();
      return Boolean(orgName && targetName && targetName === orgName);
    });
  }, [listings, currentUser, canonicalRole]);

  const donorComputedMetrics = useMemo(() => {
    const rescued = donorListings.filter(
      l => l.status === 'Matched' || l.status === 'Delivered' || l.status === 'Completed'
    );
    const totalKg = rescued.reduce((sum, item) => sum + (Number(item.weight_kg) || 0), 0);
    const totalMeals = rescued.reduce((sum, item) => sum + (Number(item.portion_count) || 0), 0);
    const co2Kg = totalKg * 2.5;

    const byDate = {};
    rescued.forEach(item => {
      const d = item.batch_date || (item.created_at ? item.created_at.split('T')[0] : new Date().toISOString().split('T')[0]);
      if (!byDate[d]) byDate[d] = { date: d, kg: 0, meals: 0, co2: 0 };
      const w = Number(item.weight_kg) || 0;
      const m = Number(item.portion_count) || 0;
      byDate[d].kg += w;
      byDate[d].meals += m;
      byDate[d].co2 += w * 2.5;
    });

    const weekly_savings = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));

    return {
      total_food_saved_kg: totalKg,
      total_meals_served: totalMeals,
      co2_avoided_kg: co2Kg,
      weekly_savings
    };
  }, [donorListings]);

  const activeCourierDispatch = useMemo(() => {
    if (dispatches.length === 0) return null;
    return dispatches.find(d => d.delivery_status !== 'Delivered') || dispatches[0];
  }, [dispatches]);

  const handleAddListing = async (payload) => {
    if (!currentUser || canonicalRole !== 'Donor' || !payload) return;
    setIsAiNegotiating(true);

    const allShelters = getMergedBeneficiaries(beneficiaries);

    const backendRes = await createListingOnBackend({
      donor_id: payload.donor_id,
      food_title: payload.food_title,
      category: payload.category,
      batch_date: payload.batch_date,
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
      const matchedShelterObj = allShelters.find(
        b => (b.beneficiary_id || b.id) === agentRes?.matched_shelter_id
      );
      const matchedName =
        agentRes?.matched_shelter_name ||
        matchedShelterObj?.user_profiles?.organization_name ||
        matchedShelterObj?.organization_name ||
        null;
      const matchPin = agentRes?.verification_pin || agentRes?.dispatch?.verification_pin || null;

      const enrichedItem = {
        ...created,
        batch_date: payload.batch_date,
        status: isMatched ? 'Matched' : 'Pending',
        hotel_name: payload.hotel_name,
        hotel_address: payload.hotel_address,
        matched_beneficiary_id: agentRes?.matched_shelter_id || null,
        matched_beneficiary: isMatched ? matchedName : null,
        beneficiary_address: matchedShelterObj?.address || '',
        verification_pin: matchPin
      };

      syncListingsState(prev => [enrichedItem, ...prev]);

      if (isMatched && agentRes?.dispatch) {
        const newDisp = {
          ...agentRes.dispatch,
          pickup: {
            name: payload.hotel_name,
            address: payload.hotel_address,
            lat: currentUser.latitude,
            lng: currentUser.longitude
          },
          delivery: {
            name: matchedName,
            address: enrichedItem.beneficiary_address,
            lat: matchedShelterObj?.latitude,
            lng: matchedShelterObj?.longitude
          },
          food_item: `${payload.food_title} (${payload.portion_count} portions)`,
          weight_kg: payload.weight_kg,
          distance_km: agentRes.dispatch.estimated_distance_km,
          eta_mins: agentRes.dispatch.estimated_duration_mins,
          qr_code_pin: matchPin
        };
        syncDispatchesState(prev => [newDisp, ...prev]);
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.5 } });
      }

      setIsAiNegotiating(false);
      return;
    }

    if (!backendRes.offline && backendRes.message) {
      setLastAgentResult({
        status: 'error',
        logs: [`Backend Error: ${backendRes.message}`]
      });
      setIsAiNegotiating(false);
      return;
    }

    // Multi-shelter capacity-aware + distance-scored local matching
    const expMs = Date.parse(payload.expiration_time);
    const remainingHours = (expMs - Date.now()) / 3600000;
    const logs = [`Berhasil ambil listing '${payload.food_title}' & ${allShelters.length} kandidat panti.`];

    if (allShelters.length === 0) {
      logs.push('REJECTED: Belum ada akun Beneficiary/Panti yang terdaftar.');
      syncListingsState(prev => [{ ...payload, id: `list-${Date.now()}`, status: 'Pending' }, ...prev]);
      setLastAgentResult({ status: 'no_match_found', logs });
      setIsAiNegotiating(false);
      return;
    }

    if (remainingHours <= 0.35) {
      logs.push(`REJECTED: Makanan hampir kadaluwarsa! Sisa waktu: ${remainingHours.toFixed(2)} jam.`);
      syncListingsState(prev => [{ ...payload, id: `list-${Date.now()}`, status: 'Pending' }, ...prev]);
      setLastAgentResult({ status: 'expired_risk', logs });
      setIsAiNegotiating(false);
      return;
    }

    const catLower = (payload.category || '').toLowerCase();
    const isNonHalal = catLower.includes('non-halal');
    const isHalal = !isNonHalal;
    const isVeggie = catLower.includes('vegetarian') || catLower.includes('fruit');

    // Track already allocated portions per shelter
    const allocatedMap = {};
    listings.forEach(l => {
      if ((l.status === 'Matched' || l.status === 'Delivered') && l.matched_beneficiary_id) {
        allocatedMap[l.matched_beneficiary_id] =
          (allocatedMap[l.matched_beneficiary_id] || 0) + (Number(l.portion_count) || 0);
      }
    });

    const scoredCandidates = allShelters
      .filter(s => {
        if (s.requires_halal && !isHalal) return false;
        if (s.requires_vegetarian && !isVeggie) return false;
        const maxCap = Number(s.max_capacity_servings) || 50;
        const used = allocatedMap[s.beneficiary_id || s.id] || 0;
        return maxCap - used > 0;
      })
      .map(s => {
        const sid = s.beneficiary_id || s.id;
        const maxCap = Number(s.max_capacity_servings) || 50;
        const used = allocatedMap[sid] || 0;
        const remainingCap = Math.max(0, maxCap - used);
        const distKm = Number(
          haversineKm(currentUser.latitude, currentUser.longitude, s.latitude, s.longitude).toFixed(2)
        );
        const headroomScore = (remainingCap / maxCap) * 50;
        const fitScore = Math.min((Number(payload.portion_count) || 1) / Math.max(remainingCap, 1), 1) * 30;
        const proximityScore = Math.max(0, 20 - distKm);
        return {
          shelter: s,
          sid,
          remainingCap,
          distKm,
          etaMins: Math.max(8, Math.round((distKm / 24) * 60)),
          score: Number((headroomScore + fitScore + proximityScore).toFixed(1))
        };
      })
      .sort((a, b) => b.score - a.score);

    if (scoredCandidates.length === 0) {
      logs.push('REJECTED: Tidak ada panti yang cocok dengan syarat halal/gizi atau sisa kapasitas.');
      syncListingsState(prev => [{ ...payload, id: `list-${Date.now()}`, status: 'Pending' }, ...prev]);
      setLastAgentResult({ status: 'no_match_found', logs });
      setIsAiNegotiating(false);
      return;
    }

    const winner = scoredCandidates[0];
    const best = winner.shelter;
    const matchPin = generateUniqueMatchPin();
    const shelterName = best.organization_name || 'Beneficiary Shelter';
    const shelterAddr = best.address || '';
    const listingId = `list-${Date.now()}`;

    logs.push(
      `MATCH SUCCESS: Matched dengan '${shelterName}' (Skor: ${winner.score}, Jarak: ${winner.distKm} km, Sisa Kapasitas: ${winner.remainingCap} porsi, PIN: ${matchPin}).`
    );

    const matchedItem = {
      ...payload,
      id: listingId,
      status: 'Matched',
      matched_beneficiary_id: winner.sid,
      matched_beneficiary: shelterName,
      beneficiary_address: shelterAddr,
      verification_pin: matchPin
    };

    syncListingsState(prev => [matchedItem, ...prev]);
    syncDispatchesState(prev => [
      {
        id: `disp-${Date.now()}`,
        listing_id: listingId,
        pickup_address: payload.hotel_name,
        delivery_address: shelterName,
        pickup: { name: payload.hotel_name, address: payload.hotel_address, lat: currentUser.latitude, lng: currentUser.longitude },
        delivery: { name: shelterName, address: shelterAddr, lat: best.latitude, lng: best.longitude },
        food_item: `${payload.food_title} (${payload.portion_count} portions)`,
        weight_kg: payload.weight_kg,
        distance_km: winner.distKm,
        eta_mins: winner.etaMins,
        delivery_status: 'Assigned',
        qr_code_pin: matchPin
      },
      ...prev
    ]);
    setLastAgentResult({ status: 'success', logs });
    setIsAiNegotiating(false);
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.5 } });
  };

  const handleCompleteDelivery = async (dispatchId) => {
    const target = dispatches.find(d => d.id === dispatchId) || activeCourierDispatch;
    if (!target) return;

    const rescuedKg = Number(target.weight_kg) || 0;
    const carbonOffsetKg = Number((rescuedKg * 2.5).toFixed(2));

    await updateDeliveryStatusOnBackend(target.id, 'Delivered', currentUser?.id);
    await createImpactLogOnBackend({
      dispatch_id: String(target.id).startsWith('disp-') ? null : target.id,
      weight_rescued_kg: rescuedKg,
      carbon_offset_kg: carbonOffsetKg
    });

    syncDispatchesState(prev =>
      prev.map(d => (d.id === target.id ? { ...d, delivery_status: 'Delivered', eta_mins: 0 } : d))
    );
    if (target.listing_id) {
      syncListingsState(prev =>
        prev.map(l => (l.id === target.listing_id ? { ...l, status: 'Delivered' } : l))
      );
    }
  };

  const handleUpdatePreferences = async (prefs) => {
    await saveBeneficiaryConstraintsOnBackend(prefs);
    syncBeneficiariesState(prev => {
      const enriched = {
        ...prefs,
        id: currentUser.id,
        organization_name: currentUser.organization_name || currentUser.name,
        address: currentUser.address,
        latitude: currentUser.latitude,
        longitude: currentUser.longitude
      };
      const exists = prev.some(b => (b.beneficiary_id || b.id) === prefs.beneficiary_id);
      if (exists) {
        return prev.map(b => ((b.beneficiary_id || b.id) === prefs.beneficiary_id ? { ...b, ...enriched } : b));
      }
      return [...prev, enriched];
    });
  };

  const handleAuthSuccess = (user) => {
    const role = normalizeCanonicalRole(user.role);
    const normalizedUser = { ...user, role, user_role: role };
    const tabs = ROLE_ALLOWED_TABS[role] || [];
    if (tabs.length > 0) setRequestedPortal(tabs[0]);
    if (role === 'Beneficiary') {
      syncBeneficiariesState(getMergedBeneficiaries(beneficiaries));
    }
    setCurrentUser(normalizedUser);
  };

  const handleLogout = () => {
    clearStoredSession();
    setCurrentUser(null);
    setLastAgentResult(null);
  };

  if (!currentUser) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: theme === 'dark' ? '#3C0000' : '#FFFFFF', transition: 'background-color 0.25s ease', position: 'relative' }}>
        {/* Circular Dark / Light Mode Toggle on Login & Signup */}
        <div style={{ position: 'fixed', top: '24px', right: '28px', zIndex: 100 }}>
          <button
            type="button"
            onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: '#FFFBC6',
              border: 'none',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              userSelect: 'none'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            {theme === 'dark' ? (
              <Sun style={{ width: '22px', height: '22px', color: '#8D0E17', strokeWidth: 2.2 }} />
            ) : (
              <Moon style={{ width: '22px', height: '22px', color: '#8D0E17', strokeWidth: 2.2 }} />
            )}
          </button>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <AuthModal
            isOpen={true}
            initialMode="login"
            onAuthSuccess={handleAuthSuccess}
            theme={theme}
          />
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: theme === 'dark' ? '#3C0000' : '#FFFFFF', transition: 'background-color 0.25s ease', fontFamily: "'Poppins', sans-serif", position: 'relative' }}>
      <FloatingFoodBackground />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar
          activePortal={activePortal}
          setActivePortal={setRequestedPortal}
          currentUser={{ ...currentUser, role: canonicalRole }}
          onLogout={handleLogout}
          backendOnline={backendOnline}
          theme={theme}
          setTheme={setTheme}
        />

        <main style={{ maxWidth: '1080px', margin: '0 auto', width: '100%', padding: '0 20px 48px 20px', flex: 1, boxSizing: 'border-box' }}>
          <ErrorBoundary>
            {activePortal === 'donor' && canonicalRole === 'Donor' && (
              <DonorPortal
                donorUser={currentUser}
                listings={donorListings}
                onAddListing={handleAddListing}
                isAiNegotiating={isAiNegotiating}
                lastAgentResult={lastAgentResult}
              />
            )}

            {activePortal === 'shelter' && canonicalRole === 'Beneficiary' && (
              <ShelterPortal
                beneficiaryUser={currentUser}
                shelterConstraints={currentShelterConstraints}
                claimedBatches={shelterAssignedBatches}
                onUpdatePreferences={handleUpdatePreferences}
                onVerifyHandover={(batch) => {
                  const matchingDisp = dispatches.find(d => d.listing_id === batch.id);
                  if (matchingDisp) {
                    handleCompleteDelivery(matchingDisp.id);
                  } else {
                    syncListingsState(prev => prev.map(l => (l.id === batch.id ? { ...l, status: 'Delivered' } : l)));
                  }
                }}
              />
            )}

            {activePortal === 'courier' && canonicalRole === 'Courier' && (
              activeCourierDispatch ? (
                <CourierPortal
                  courierUser={currentUser}
                  dispatch={activeCourierDispatch}
                  onCompleteDelivery={handleCompleteDelivery}
                />
              ) : (
                <div className="panel" style={{ padding: '40px 24px', textAlign: 'center', marginTop: '24px' }}>
                  <h2 className="section-title">No Active Dispatches Assigned</h2>
                  <p className="section-desc">When a hotel food batch matches a beneficiary shelter, the street route and verification PIN will appear here.</p>
                </div>
              )
            )}

            {activePortal === 'impact' && canonicalRole === 'Donor' && (
              <ImpactDashboard
                metrics={donorComputedMetrics}
                hotelName={currentUser.organization_name || currentUser.name}
              />
            )}

            {activePortal === 'admin' && canonicalRole === 'Admin' && (
              <AdminPortal
                localListings={listings}
                localBeneficiaries={beneficiaries}
              />
            )}
          </ErrorBoundary>
        </main>

      <footer style={{ padding: '0 20px 24px 20px', maxWidth: '1080px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <div
          style={{
            backgroundColor: '#FFFBC6',
            borderRadius: '20px',
            padding: '12px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)',
            fontSize: '12.5px',
            color: '#8D0E17',
            fontFamily: "'Poppins', sans-serif"
          }}
        >
          <div>
            <strong style={{ color: '#8D0E17', fontWeight: 800 }}>rePlate</strong> &mdash; Food Surplus Redistribution Platform
          </div>
          <div style={{ fontWeight: 600 }}>
            Universitas Indonesia &bull; Fakultas Teknik &bull; Group 12 (2026)
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}