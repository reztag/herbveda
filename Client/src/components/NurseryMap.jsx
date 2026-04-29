import React from 'react';
import { ExternalLink, LocateFixed } from 'lucide-react';

const NurseryMap = ({ userLocation }) => {
  if (!userLocation || !userLocation.lat) {
    return (
      <div className="rounded-[2rem] border border-dashed border-[rgba(47,122,69,0.2)] bg-white/70 p-10 text-center text-[var(--muted)]">
        <p className="font-medium">Acquiring GPS signal...</p>
      </div>
    );
  }

  const mapEmbedUrl = `https://maps.google.com/maps?q=nursery&ll=${userLocation.lat},${userLocation.lng}&z=14&output=embed`;

  return (
    <div className="relative mt-6 overflow-hidden rounded-[2.4rem] border border-white/40 shadow-2xl ring-1 ring-[rgba(47,122,69,0.1)]">
      <div className="relative h-[500px] w-full">
        <iframe
          title="Nursery Locator"
          width="100%"
          height="100%"
          frameBorder="0"
          src={mapEmbedUrl}
          className="filter contrast-110 grayscale-[20%]"
        />
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-[1.6rem] border border-white/60 bg-white/88 p-3 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-2">
          <LocateFixed size={15} className="text-[var(--leaf)]" />
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--muted)]">
            Live GPS: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
          </span>
        </div>
        <a
          href={`https://www.google.com/maps/search/nursery/@${userLocation.lat},${userLocation.lng},15z`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--leaf)] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-white transition-transform active:scale-95"
        >
          Open in Google Maps <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
};

export default NurseryMap;
