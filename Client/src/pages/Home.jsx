import React, { useMemo, useState } from 'react';
import NurseryCard from '../components/NurseryCard';
import { FEATURED_GARDEN_IMAGES } from '../lib/ui-content';

const Home = () => {
  const [activeTab, setActiveTab] = useState('herbs');

  const nurseryHighlights = useMemo(
    () => [
      {
        name: 'Canopy Courtyard Nursery',
        distance: '1.8 km',
        rating: '4.8',
        specialty: 'Herbs, seedlings, and seasonal greens',
        address: 'Alpha 2, Greater Noida',
        image: FEATURED_GARDEN_IMAGES.hero,
      },
      {
        name: 'Tulsi Trail Garden Center',
        distance: '2.9 km',
        rating: '4.6',
        specialty: 'Medicinal herbs and potted aromatics',
        address: 'Beta 1, Greater Noida',
        image: FEATURED_GARDEN_IMAGES.tulsi,
      },
    ],
    []
  );

  return (
    <div className="mx-auto min-h-screen max-w-3xl space-y-4 p-4">
      <div className="botanical-shell overflow-hidden">
        <div className="flex border-b border-[var(--line)] bg-white/70">
          <button
            onClick={() => setActiveTab('herbs')}
            className={`flex-1 py-4 text-sm font-black uppercase tracking-[0.18em] ${
              activeTab === 'herbs' ? 'text-[var(--leaf)] border-b-4 border-[var(--leaf)]' : 'text-[var(--muted)]'
            }`}
          >
            Explore Herbs
          </button>
          <button
            onClick={() => setActiveTab('nurseries')}
            className={`flex-1 py-4 text-sm font-black uppercase tracking-[0.18em] ${
              activeTab === 'nurseries' ? 'text-[var(--leaf)] border-b-4 border-[var(--leaf)]' : 'text-[var(--muted)]'
            }`}
          >
            Nearby Nursery
          </button>
        </div>

        <div className="p-5">
          {activeTab === 'herbs' ? (
            <p className="text-sm leading-7 text-[var(--muted)]">
              This legacy mobile-style page is not currently routed, but it now uses the same refreshed visuals as the rest of the app instead of carrying stale placeholder wiring.
            </p>
          ) : (
            <div className="space-y-4">
              {nurseryHighlights.map((nursery) => (
                <NurseryCard key={nursery.name} nursery={nursery} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
