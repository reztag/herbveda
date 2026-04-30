import React from 'react';
import { Leaf, Sparkles } from 'lucide-react';
import { FEATURED_GARDEN_IMAGES } from '../lib/ui-content';

const Navbar = () => {
  return (
    <nav
      className="relative overflow-hidden rounded-[2.3rem] border border-white/40 px-6 py-7 text-white shadow-[0_22px_52px_rgba(32,65,35,0.2)]"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(26,69,40,0.68), rgba(67,119,73,0.46)), url(${FEATURED_GARDEN_IMAGES.hero})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,228,168,0.3),_transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(190,234,190,0.28),_transparent_24%)]" />
      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-[1.4rem] bg-white/14 ring-1 ring-white/25 backdrop-blur-md">
            <Leaf size={28} className="text-white" />
          </div>
          <div>
            <div className="botanical-chip !mb-2 !bg-white/25 !text-white !border-white/35">
              <Sparkles size={12} /> Living Herb Journal
            </div>
            <h1 className="botanical-title text-4xl leading-none">HerbVeda</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/84">
              A bright herbal atlas for remedy notes, nursery scouting, and curiosity-led plant browsing.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-white/35 bg-white/25 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white">Ayurvedic</span>
          <span className="rounded-full border border-white/35 bg-white/25 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white">Curated Garden</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
