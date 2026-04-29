import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Leaf, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import CategoryCard from '../components/CategoryCard';
import { CATEGORY_META, FEATURED_GARDEN_IMAGES } from '../lib/ui-content';

const HomePage = () => {
  const [ailmentTerm, setAilmentTerm] = useState('');
  const navigate = useNavigate();

  const featuredCategories = useMemo(() => Object.values(CATEGORY_META), []);

  const handleAilmentSearch = (event) => {
    event.preventDefault();
    if (ailmentTerm.trim()) {
      navigate(`/search?ailment=${encodeURIComponent(ailmentTerm)}`);
    }
  };

  return (
    <div className="min-h-screen px-5 py-5 md:px-8 md:py-8">
      <Navbar />

      <main className="mx-auto mt-8 max-w-7xl space-y-8">
        <section className="grid gap-8 xl:grid-cols-[1.25fr,0.75fr]">
          <div className="botanical-shell p-8 md:p-10">
            <div className="botanical-noise absolute inset-0 opacity-30" />
            <div className="relative">
              <p className="botanical-chip">
                <Sparkles size={12} /> Herb-led exploration
              </p>
              <h1 className="botanical-title mt-5 max-w-3xl text-5xl leading-tight text-[var(--ink)] md:text-6xl">
                Find the right plant for your mood, ritual, kitchen, or wellness shelf.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted)]">
                HerbVeda keeps the original soft green palette, then pushes it into something more cheerful:
                layered textures, brighter cards, richer imagery, and clearer pathways into the garden library.
              </p>

              <form onSubmit={handleAilmentSearch} className="mt-8 flex flex-col gap-3 md:flex-row">
                <input
                  type="text"
                  placeholder="Try: stress, sore throat, digestion, sleep..."
                  value={ailmentTerm}
                  onChange={(event) => setAilmentTerm(event.target.value)}
                  className="botanical-input flex-1 text-base"
                />
                <button type="submit" className="botanical-button min-w-40">
                  Search garden <ArrowRight size={16} />
                </button>
              </form>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="botanical-chip">Tulsi notes</span>
                <span className="botanical-chip">Night tea ideas</span>
                <span className="botanical-chip">Fragrant herbs</span>
              </div>
            </div>
          </div>

          <div className="botanical-shell overflow-hidden">
            <div className="relative h-full min-h-[22rem]">
              <img src={FEATURED_GARDEN_IMAGES.hero} alt="Herb garden" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,42,27,0.14),rgba(18,42,27,0.68))]" />
              <div className="absolute inset-x-6 bottom-6 rounded-[1.8rem] border border-white/25 bg-white/14 p-5 text-white backdrop-blur-md">
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-white/78">
                  <Compass size={14} />
                  Garden trail
                </div>
                <p className="mt-3 text-lg font-semibold leading-7">
                  Browse by category, zoom into plant details, then jump to the nursery map when you’re ready to find one nearby.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[0.9fr,1.1fr]">
          <div className="botanical-shell p-7">
            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/70">What changed</p>
            <h2 className="botanical-title mt-3 text-3xl text-[var(--leaf-deep)]">A brighter, more whimsical garden surface</h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-[var(--muted)]">
              <p>
                Softer cards, stronger hover states, layered backgrounds, and clearer category storytelling make the app feel more alive without changing the underlying information structure.
              </p>
              <p>
                The new imagery is linked from real web sources instead of placeholders, so the botanical surfaces feel intentional and consistent.
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredCategories.map((category) => (
              <Link key={category.title} to={`/category/${category.title}`} className="block">
                <CategoryCard title={category.title} />
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
