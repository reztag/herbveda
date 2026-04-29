import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { FEATURED_GARDEN_IMAGES } from '../lib/ui-content';

const NurseryCard = ({ nursery }) => {
  return (
    <div className="botanical-card group flex gap-4 p-4">
      <div className="relative flex-shrink-0">
        <img
          src={nursery.image || FEATURED_GARDEN_IMAGES.hero}
          alt={nursery.name}
          className="h-28 w-28 rounded-2xl object-cover shadow-sm transition-transform duration-300 group-hover:scale-105 md:h-32 md:w-32"
        />
        <div className="absolute bottom-2 right-2 rounded-full bg-white/90 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-[var(--leaf)] shadow-md">
          {nursery.deliveryTime || 'Open now'}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <h3 className="truncate text-lg font-bold leading-tight text-[var(--ink)]">{nursery.name}</h3>

        <div className="mt-1 flex items-center gap-1">
          <div className="flex items-center justify-center rounded-full bg-[var(--leaf)] p-0.5">
            <Star size={10} className="fill-current text-white" />
          </div>
          <span className="text-sm font-bold text-[var(--ink)]">{nursery.rating}</span>
          <span className="text-gray-300">•</span>
          <span className="text-sm font-bold text-[var(--muted)]">{nursery.distance}</span>
        </div>

        <p className="mt-1 line-clamp-1 text-sm italic text-[var(--muted)]">{nursery.specialty}</p>

        <div className="mt-3 flex items-center justify-between">
          <span className="rounded-full border border-[rgba(231,186,87,0.24)] bg-[rgba(255,241,210,0.9)] px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-[#9d6728]">
            Garden pickup
          </span>
          <span className="ml-2 inline-flex truncate items-center gap-1 text-[10px] font-medium text-[var(--muted)]">
            {nursery.address.split(',')[1] || 'Greater Noida'}
            <ArrowRight size={12} className="text-[var(--leaf)]" />
          </span>
        </div>
      </div>
    </div>
  );
};

export default NurseryCard;
