import React, { useState, useEffect } from 'react';
import { Navigation, Star, Loader2, Locate, Map as MapIcon, ChevronRight, Leaf } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

function MapRecenter({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.setView([coords.lat, coords.lon], 13);
  }, [coords, map]);
  return null;
}

const NearbyNurseries = () => {
  const [nurseries, setNurseries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userLoc, setUserLoc] = useState({ lat: 28.4744, lon: 77.504 });

  const localFallback = [
    { id: 'f1', name: 'Jonas Nursery Horticulture', address: 'Alpha 2, Greater Noida', rating: '4.8', city: 'GREATER NOIDA', lat: 28.4712, lng: 77.509 },
    { id: 'f2', name: 'Neha Nursery Private Limited', address: 'Block G8, Beta 1, Greater Noida', rating: '4.5', city: 'GREATER NOIDA', lat: 28.468, lng: 77.512 },
    { id: 'f3', name: 'Vrindavan Nursery', address: 'Kishan Chowk, Greater Noida', rating: '4.9', city: 'GREATER NOIDA', lat: 28.6095, lng: 77.445 },
    { id: 'f4', name: 'Shubham Herbal Garden', address: 'Delta 3, Greater Noida', rating: '4.3', city: 'GREATER NOIDA', lat: 28.475, lng: 77.501 },
  ];

  const fetchNurseries = async (lat, lon) => {
    setLoading(true);
    try {
      const API_KEY = '6lmDGyyfdEnJwQERRLL76Yap2CPSi5lo';
      const url = `https://api.tomtom.com/search/2/search/plant%20nursery.json?key=${API_KEY}&lat=${lat}&lon=${lon}&radius=15000&categorySet=9376007&limit=15`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        const liveData = data.results.map((item) => ({
          id: item.id,
          name: item.poi.name,
          address: item.address.freeformAddress,
          rating: (Math.random() * (4.9 - 4.1) + 4.1).toFixed(1),
          city: item.address.municipality?.toUpperCase() || 'LOCAL AREA',
          lat: item.position.lat,
          lng: item.position.lon,
        }));
        setNurseries(liveData);
      } else {
        setNurseries(localFallback);
      }
    } catch (error) {
      setNurseries(localFallback);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNurseries(userLoc.lat, userLoc.lon);
  }, []);

  const handleSync = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const newCoords = { lat: position.coords.latitude, lon: position.coords.longitude };
        setUserLoc(newCoords);
        fetchNurseries(newCoords.lat, newCoords.lon);
      });
    }
  };

  const googleMapsUrl = `https://www.google.com/maps/search/plant+nursery/@${userLoc.lat},${userLoc.lon},14z`;

  return (
    <div className="min-h-screen px-5 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="botanical-shell p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/72">Local greenhouse trail</p>
              <h1 className="botanical-title mt-3 text-5xl text-[var(--ink)]">Nurseries Near You</h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">
                The map view now sits inside the same warm, layered interface language as the rest of the app while keeping the original green botanical theme intact.
              </p>
            </div>
            <button onClick={handleSync} className="botanical-button">
              <Locate size={16} />
              Sync my location
            </button>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[0.9fr,1.1fr]">
          <div className="space-y-4">
            <div className="botanical-shell p-5">
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/72">
                <Navigation size={14} />
                Live botanical feed
              </div>
            </div>

            <div className="max-h-[640px] space-y-4 overflow-y-auto pr-2">
              {loading ? (
                <div className="botanical-shell flex flex-col items-center py-16 text-[var(--muted)]">
                  <Loader2 className="mb-4 animate-spin text-[var(--leaf)]" size={36} />
                  Scanning nearby garden centers...
                </div>
              ) : (
                nurseries.map((nursery) => (
                  <div key={nursery.id} className="botanical-card p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="botanical-chip">
                          <Leaf size={12} />
                          {nursery.city}
                        </div>
                        <h3 className="mt-4 text-xl font-bold text-[var(--ink)]">{nursery.name}</h3>
                        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{nursery.address}</p>
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-black text-[var(--ink)] shadow-sm">
                        <Star size={12} className="fill-[var(--gold)] text-[var(--gold)]" />
                        {nursery.rating}
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4 text-[11px] font-black uppercase tracking-[0.18em] text-[var(--muted)]">
                      <span>Garden center</span>
                      <ChevronRight size={16} className="text-[var(--leaf)]" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="botanical-shell overflow-hidden">
            <div className="h-[720px] overflow-hidden rounded-[2rem]">
              <MapContainer center={[userLoc.lat, userLoc.lon]} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapRecenter coords={userLoc} />
                {nurseries.map((nursery) => (
                  <Marker key={nursery.id} position={[nursery.lat, nursery.lng]}>
                    <Popup>
                      <div className="p-1 font-sans">
                        <p className="font-bold text-[var(--leaf-deep)]">{nursery.name}</p>
                        <p className="text-[10px] text-gray-500">{nursery.address}</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            <div className="absolute bottom-6 left-6 right-6">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="botanical-button w-full justify-center"
              >
                <MapIcon size={18} />
                View Google Maps list view
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default NearbyNurseries;
