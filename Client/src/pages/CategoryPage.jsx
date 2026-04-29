import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PlantCard from '../components/PlantCard';
import { fetchJson } from '../lib/api';
import { getCategoryMeta } from '../lib/ui-content';

const CategoryPage = () => {
  const { categoryName } = useParams();
  const [filteredPlants, setFilteredPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const category = getCategoryMeta(categoryName);

  useEffect(() => {
    const fetchAndFilterPlants = async () => {
      try {
        setLoading(true);
        const allPlants = await fetchJson('/api/plants');
        const filtered = allPlants.filter(
          (plant) => plant.category?.toLowerCase() === categoryName?.toLowerCase()
        );
        setFilteredPlants(filtered);
      } catch (error) {
        console.error('Failed to fetch plants:', error);
        setFilteredPlants([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAndFilterPlants();
  }, [categoryName]);

  return (
    <div className="min-h-screen px-5 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="grid gap-8 lg:grid-cols-[0.8fr,1.2fr]">
          <div className="botanical-shell overflow-hidden">
            <img src={category.image} alt={category.title} className="h-full min-h-[20rem] w-full object-cover" />
          </div>
          <div className="botanical-shell p-8">
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--leaf)] transition hover:text-[var(--leaf-deep)]">
              <ArrowLeft size={16} />
              Back to garden
            </Link>
            <p className="mt-6 text-[11px] font-black uppercase tracking-[0.2em] text-[var(--leaf-deep)]/72">{category.eyebrow}</p>
            <h1 className="botanical-title mt-3 text-5xl text-[var(--ink)]">{category.title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">{category.description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="botanical-chip">Curated set</span>
              <span className="botanical-chip">{filteredPlants.length} plants</span>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          {loading ? (
            <div className="botanical-shell p-10 text-center text-[var(--muted)]">Loading category plants...</div>
          ) : filteredPlants.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredPlants.map((plant) => (
                <PlantCard key={plant._id} plant={plant} />
              ))}
            </div>
          ) : (
            <div className="botanical-shell p-10 text-center text-[var(--muted)]">
              No plants are currently available in this category.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CategoryPage;
