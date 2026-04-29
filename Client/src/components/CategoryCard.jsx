import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getCategoryMeta } from '../lib/ui-content';

const CategoryCard = ({ title }) => {
  const category = getCategoryMeta(title);

  return (
    <div className={`botanical-card group h-full min-h-64 bg-gradient-to-br ${category.glow} p-6`}>
      <div className="absolute inset-0 botanical-noise opacity-30" />
      <div className="relative flex h-full flex-col">
        <div className="overflow-hidden rounded-[1.6rem] border border-white/40 shadow-md">
          <img src={category.image} alt={category.title} className="h-40 w-full object-cover transition duration-500 group-hover:scale-105" />
        </div>
        <div className="mt-5">
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/70">{category.eyebrow}</p>
          <h2 className="botanical-title mt-2 text-3xl text-[var(--leaf-deep)]">{category.title}</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{category.description}</p>
        </div>
        <div className="mt-auto pt-6">
          <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[var(--leaf-deep)]">
            Browse collection <ArrowRight size={16} className="transition group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;
