import React, { useState } from 'react';
import Navbar from './components/Navbar';
import DonorPortal from './components/DonorPortal';
import ShelterPortal from './components/ShelterPortal';
import CourierPortal from './components/CourierPortal';
import ImpactDashboard from './components/ImpactDashboard';
import ProjectSpecsModal from './components/ProjectSpecsModal';
import { 
  INITIAL_HOTELS, 
  INITIAL_BENEFICIARIES, 
  INITIAL_LISTINGS, 
  INITIAL_DISPATCH, 
  INITIAL_IMPACT_METRICS 
} from './data/mockData';
import confetti from 'canvas-confetti';

export default function App() {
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

  // AI Negotiation State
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

      confetti({ particleCount: 60, spread: 60, origin: { y: 0.5 } });
    }, 2800);
  };

  const handleCompleteDelivery = (dispatchId) => {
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

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#F8FAFC' }}>
      
      {/* Top Main Navigation Bar */}
      <Navbar
        activePortal={activePortal}
        setActivePortal={setActivePortal}
        selectedHotel={selectedHotel}
        setSelectedHotel={setSelectedHotel}
        onTriggerAiDemo={() => handleTriggerAiDemo()}
        onOpenSpecs={() => setIsSpecsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="app-container" style={{ flex: 1, paddingBottom: '40px' }}>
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

      {/* Footer */}
      <footer style={{ background: '#FFFFFF', borderTop: '1px solid #E2E8F0', padding: '20px 0', textAlign: 'center', fontSize: '12px', color: '#64748B' }}>
        <div className="app-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <span><strong>rePlate</strong> — Autonomous Multi-Agent Food Surplus Redistribution System</span>
          <span>Universitas Indonesia • Group 12 • 2026</span>
        </div>
      </footer>

      {/* Project Specs & MoU Modal */}
      <ProjectSpecsModal
        isOpen={isSpecsOpen}
        onClose={() => setIsSpecsOpen(false)}
      />

    </div>
  );
}
