import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Leaf, MapPin, Sparkles, MessageCircle } from 'lucide-react';
import Accordion from '../components/Accordion';
import Navbar from '../components/Navbar';
import NurseryMap from '../components/NurseryMap';
import { fetchJson } from '../lib/api';
import { getPlantFallbackImage, getPlantImage, getPlantScientificName, getPlantSummary } from '../lib/ui-content';

const PlantDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [askVedaOpen, setAskVedaOpen] = useState(false);

  useEffect(() => {
    const fetchPlant = async () => {
      try {
        setLoading(true);
        const data = await fetchJson(`/api/plants/${id}`);
        setPlant(data);
      } catch (error) {
        console.error('Error fetching herb:', error);
        setPlant(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPlant();
  }, [id]);

  const handleFindNursery = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setShowMap(true);
        },
        () => alert('Please enable location permissions.')
      );
    }
  };

  if (loading) {
    return <div className="p-10 text-center font-bold text-[var(--leaf)]">Loading Veda intelligence...</div>;
  }

  if (!plant) {
    return <div className="p-10 text-center text-[#aa4538]">Plant data not found.</div>;
  }

  return (
    <div className="min-h-screen px-5 py-5 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <Navbar />

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--leaf)] transition hover:text-[var(--leaf-deep)]"
        >
          <ArrowLeft size={16} />
          Back to library
        </button>

        <section className="grid gap-8 xl:grid-cols-[1.05fr,0.95fr]">
          <div className="botanical-shell overflow-hidden">
            <img
              src={getPlantImage(plant)}
              alt={plant.name}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = getPlantFallbackImage(plant);
              }}
              className="h-full min-h-[26rem] w-full object-cover"
            />
          </div>

          <div className="space-y-6">
            <div className="botanical-shell p-8">
              <div className="flex flex-wrap gap-3">
                <span className="botanical-chip">
                  <Leaf size={12} />
                  {plant.category || 'Herbal'}
                </span>
                <span className="botanical-chip">
                  <Sparkles size={12} />
                  Plant spotlight
                </span>
              </div>
              <h1 className="botanical-title mt-6 text-5xl text-[var(--ink)] md:text-6xl">{plant.name}</h1>
              <p className="mt-3 text-lg italic text-[var(--leaf)]/80">{getPlantScientificName(plant)}</p>
              <p className="mt-5 text-base leading-8 text-[var(--muted)]">{getPlantSummary(plant)}</p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.6rem] border border-[var(--line)] bg-white/70 p-5">
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/72">Category</p>
                  <p className="mt-2 text-lg font-semibold text-[var(--ink)]">{plant.category || 'Botanical'}</p>
                </div>
                <div className="rounded-[1.6rem] border border-[var(--line)] bg-white/70 p-5">
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/72">Family</p>
                  <p className="mt-2 text-lg font-semibold text-[var(--ink)]">{plant.family || 'Traditional herb family'}</p>
                </div>
              </div>

              <button 
                onClick={() => {
                  localStorage.setItem('herbveda.pendingQuestion', `Tell me more about ${plant.name}`);
                  window.dispatchEvent(new Event('askVEDA'));
                }}
                className="botanical-button w-full mt-4"
              >
                <MessageCircle size={16} />
                Ask more about this plant
              </button>
            </div>

            <div className="botanical-shell p-8">
              <h2 className="botanical-title text-3xl text-[var(--leaf-deep)]">Bring this plant closer</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                Want to see where nearby nurseries might stock this herb? Use your live location and open the map layer below.
              </p>
              <button onClick={handleFindNursery} className="botanical-button mt-6">
                <MapPin size={16} />
                Find nearby nurseries
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-8 xl:grid-cols-[0.9fr,1.1fr]">
          <div className="botanical-shell p-8">
            <h2 className="botanical-title text-3xl text-[var(--leaf-deep)]">Medicinal intelligence</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              Expand each section for a fuller description, usage notes, and safety context.
            </p>
          </div>
          <Accordion herbData={plant} />
        </section>

        {showMap && userLocation ? <NurseryMap userLocation={userLocation} /> : null}
      </div>
    </div>
  );
};

export default PlantDetailPage;
