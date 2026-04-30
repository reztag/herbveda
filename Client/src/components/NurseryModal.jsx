import React from 'react';
import { Leaf, MapPin, X, ExternalLink, Star } from 'lucide-react';

const NurseryModal = ({ nursery, isOpen, onClose }) => {
  if (!isOpen || !nursery) return null;

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nursery.name + ' ' + nursery.address)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-[rgba(32,50,40,0.45)] backdrop-blur-sm" onClick={onClose} />
      <div className="botanical-shell relative flex max-h-[85vh] w-[min(92vw,28rem)] flex-col overflow-hidden rounded-[2rem] border-[rgba(47,122,69,0.18)] bg-[rgba(255,250,243,0.97)] p-6">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-white/70 p-2 text-[var(--muted)] transition hover:bg-white hover:text-[var(--leaf-deep)]"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center border-b border-[var(--line)] pb-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-[linear-gradient(135deg,var(--leaf),var(--leaf-deep))] shadow-lg">
            <Leaf size={32} className="text-white" />
          </div>
          <h2 className="botanical-title mt-4 text-2xl text-[var(--leaf-deep)] text-center">{nursery.name}</h2>
          <div className="mt-2 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-black shadow-sm">
            <Star size={12} className="fill-[var(--gold)] text-[var(--gold)]" />
            {nursery.rating}
          </div>
        </div>

        <div className="mt-5 overflow-y-auto">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="mt-0.5 shrink-0 text-[var(--leaf)]" />
            <div>
              <p className="text-sm font-semibold text-[var(--leaf-deep)]">Address</p>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{nursery.address}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-[var(--line)] pt-5">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="botanical-button w-full justify-center"
          >
            <ExternalLink size={16} />
            Open in Google Maps
          </a>
        </div>
      </div>
    </div>
  );
};

export default NurseryModal;