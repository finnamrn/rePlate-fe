import React, { useState } from 'react';
import Navbar from './components/Navbar';
import DonorPortal from './components/DonorPortal';
import ShelterPortal from './components/ShelterPortal';
import CourierPortal from './components/CourierPortal';
import ImpactDashboard from './components/ImpactDashboard';
import ProjectSpecsModal from './components/ProjectSpecsModal';
import AuthModal from './components/AuthModal';
import { getStoredUser, clearStoredSession } from './services/auth';
import { 
  INITIAL_HOTELS, 
  INITIAL_BENEFICIARIES, 
  INITIAL_LISTINGS, 
  INITIAL_DISPATCH, 
  INITIAL_IMPACT_METRICS 
} from './data/mockData';
import confetti from 'canvas-confetti';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  const [activePortal, setActivePortal] = useState('donor');
  const [selectedHotel, setSelectedHotel] = useState(INITIAL_HOTELS[0]);
  const [selectedShelter, setSelectedShelter] = useState(INITIAL_BENEFICIARIES[0]);
  const [listings, setListings] = useState(INITIAL_LISTINGS);
  const [dispatch, setDispatch] = useState(INITIAL_DISPATCH);
  const [impactMetrics, setImpactMetrics] = useState(INITIAL_IMPACT_METRICS);
  const [claimedBatches, setClaimedBatches] = useState([
    {
      food_title: 'Nasi Box Ayam Bakar (Halal)',
      donor: 'Hotel Borobudur Jakarta',
      weight_kg: 15.4,
      portion_count: 30,
      status: 'In Transit'
    }
  ]);

  // AI Simulation State
  const [isAiNegotiating, setIsAiNegotiating] = useState(false);
  const [aiStep, setAiStep] = useState(5);
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);

  // Trigger Multi-Agent AI Simulation Flow
  const handleTriggerAiDemo = (newListingData = null) => {
    setIsAiNegotiating(true);
    setAiStep(1);

    const listingTitle = newListingData?.food_title || 'Nasi Box Ayam Bakar (Halal)';
    const weight = newListingData?.weight_kg || 15.4;
    const portions = newListingData?.portion_count || 30;

    // Simulate multi-agent steps
    setTimeout(() => setAiStep(2), 600);
    setTimeout(() => setAiStep(3), 1300);
    setTimeout(() => setAiStep(4), 2100);
    setTimeout(() => {
      setAiStep(5);
      setIsAiNegotiating(false);

      // Create new listing
      const newListing = {
        id: `list-${Date.now()}`,
        food_title: listingTitle,
        category: newListingData?.category || 'Protein & Carbs',
        weight_kg: weight,
        portion_count: portions,
        cooked_time: 'Just now',
        expiration_time: '3 hours remaining',
        dietary_tags: newListingData?.dietary_tags || ['Halal', 'Non-Vegetarian'],
        status: 'Matched',
        matched_beneficiary: selectedShelter.organization_name,
        created_at: new Date().toISOString()
      };

      setListings(prev => [newListing, ...prev]);

      // Add to shelter's auto-claimed batches
      setClaimedBatches(prev => [
        {
          food_title: listingTitle,
          donor: selectedHotel.name,
          weight_kg: weight,
          portion_count: portions,
          status: 'In Transit'
        },
        ...prev
      ]);

      // Reset courier dispatch to active
      setDispatch({
        ...INITIAL_DISPATCH,
        food_item: `${listingTitle} (${portions} portions)`,
        weight_kg: weight,
        delivery_status: 'In Transit',
        eta_mins: 18
      });

      confetti({ particleCount: 40, spread: 50, origin: { y: 0.5 } });
    }, 2800);
  };

  const handleCompleteDelivery = (_dispatchId) => {
    setDispatch(prev => ({
      ...prev,
      delivery_status: 'Delivered',
      eta_mins: 0
    }));

    // Update impact metrics
    setImpactMetrics(prev => ({
      ...prev,
      total_food_saved_kg: prev.total_food_saved_kg + 15.4,
      total_meals_served: prev.total_meals_served + 30,
      co2_avoided_kg: prev.co2_avoided_kg + 38.5
    }));
  };

  const handleUpdatePreferences = (prefs) => {
    setSelectedShelter(prev => ({
      ...prev,
      ...prefs
    }));
  };

  const handleOpenAuthModal = (mode = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    // Switch active portal to match user's role
    if (user.role === 'donor') {
      setActivePortal('donor');
      const foundHotel = INITIAL_HOTELS.find(h => 
        h.name.toLowerCase().includes((user.organization_name || '').toLowerCase()) ||
        (user.organization_name || '').toLowerCase().includes(h.name.toLowerCase())
      );
      if (foundHotel) setSelectedHotel(foundHotel);
    } else if (user.role === 'shelter') {
      setActivePortal('shelter');
      const foundShelter = INITIAL_BENEFICIARIES.find(b => 
        b.organization_name.toLowerCase().includes((user.organization_name || '').toLowerCase()) ||
        (user.organization_name || '').toLowerCase().includes(b.organization_name.toLowerCase())
      );
      if (foundShelter) setSelectedShelter(foundShelter);
    } else if (user.role === 'courier') {
      setActivePortal('courier');
    }
  };

  const handleLogout = () => {
    clearStoredSession();
    setCurrentUser(null);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-page)' }}>
      
      {/* Quiet Top Navigation */}
      <Navbar
        activePortal={activePortal}
        setActivePortal={setActivePortal}
        selectedHotel={selectedHotel}
        setSelectedHotel={setSelectedHotel}
        onTriggerAiDemo={() => handleTriggerAiDemo()}
        onOpenSpecs={() => setIsSpecsOpen(true)}
        currentUser={currentUser}
        onOpenAuthModal={handleOpenAuthModal}
        onLogout={handleLogout}
      />

      {/* Main Working Surface */}
      <main className="app-container" style={{ flex: 1, paddingBottom: '48px' }}>
        {activePortal === 'donor' && (
          <DonorPortal
            hotel={selectedHotel}
            listings={listings}
            onAddListing={handleTriggerAiDemo}
            isAiNegotiating={isAiNegotiating}
            aiStep={aiStep}
          />
        )}

        {activePortal === 'shelter' && (
          <ShelterPortal
            shelter={selectedShelter}
            claimedBatches={claimedBatches}
            onUpdatePreferences={handleUpdatePreferences}
            onVerifyHandover={() => handleCompleteDelivery()}
          />
        )}

        {activePortal === 'courier' && (
          <CourierPortal
            dispatch={dispatch}
            onCompleteDelivery={handleCompleteDelivery}
          />
        )}

        {activePortal === 'impact' && (
          <ImpactDashboard
            metrics={impactMetrics}
            hotelName={selectedHotel.name}
            onOpenCsrReport={() => setIsSpecsOpen(true)}
          />
        )}
      </main>

      {/* Clean Editorial Footer */}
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

      {/* Specs & MoU Modal */}
      <ProjectSpecsModal
        isOpen={isSpecsOpen}
        onClose={() => setIsSpecsOpen(false)}
      />

      {/* Login & Sign Up Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

    </div>
  );
}
