import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import { getPlantFallbackImage, getPlantImage, getPlantScientificName, getPlantSummary } from '../lib/ui-content';

const PlantCard = ({ plant }) => {
  return (
    <Link to={`/plant/${plant._id}`} className="group">
      <div className="botanical-card h-full overflow-hidden">
        <div className="relative h-56 overflow-hidden">
          <img
            src={getPlantImage(plant)}
            alt={plant.name}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = getPlantFallbackImage(plant);
            }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(20,36,25,0.6)] via-transparent to-transparent" />
          {plant.category ? (
            <div className="absolute left-4 top-4">
              <span className="botanical-chip !bg-white/88 !text-[var(--leaf-deep)]">
                <Leaf size={12} />
                {plant.category}
              </span>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col p-5">
          <h3 className="botanical-title text-2xl text-[var(--ink)] transition-colors group-hover:text-[var(--leaf)]">
            {plant.name}
          </h3>
          <p className="mb-3 text-sm italic text-[var(--leaf)]/80">{getPlantScientificName(plant)}</p>
          <p className="text-sm leading-6 text-[var(--muted)]">{getPlantSummary(plant)}</p>
          <div className="mt-auto flex items-center justify-between pt-5 text-[11px] font-black uppercase tracking-[0.18em] text-[var(--muted)]">
            <span>View details</span>
            <ArrowRight size={16} className="text-[var(--leaf)] transition group-hover:translate-x-1" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PlantCard;
