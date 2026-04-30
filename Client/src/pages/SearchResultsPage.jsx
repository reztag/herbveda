import React, { useEffect, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Sparkles, Loader2 } from 'lucide-react';
import { fetchJson } from '../lib/api';
import { getPlantFallbackImage, getPlantImage, getPlantScientificName } from '../lib/ui-content';

const SearchResultsPage = () => {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiThinking, setAiThinking] = useState(false);
  const [aiHint, setAiHint] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('ailment') || searchParams.get('q');
  const [searchTerm, setSearchTerm] = useState(query || '');

  useEffect(() => {
    const fetchPlants = async () => {
      setLoading(true);
      setAiHint('');
      setAiThinking(false);
      try {
        const selectedModel = localStorage.getItem('herbveda.model') || 'gemini';
        const geminiKey = localStorage.getItem('herbveda.geminiKey') || '';
        const ollamaModel = localStorage.getItem('herbveda.ollamaModel') || '';

        // Try AI search first (only for non-empty queries)
        if (query && selectedModel !== 'guest') {
          setAiThinking(true);
          try {
            const aiData = await fetchJson('/api/ai-search', {
              method: 'POST',
              body: JSON.stringify({
                query: query,
                model: selectedModel,
                geminiApiKey: geminiKey,
                ollamaModel: ollamaModel
              })
            });
            setAiThinking(false);
            if (aiData.results && aiData.results.length > 0) {
              setPlants(aiData.results);
              setAiHint(aiData.aiHint ? `${aiData.aiHint}` : 'AI-recommended for you');
            }
          } catch (e) {
            setAiThinking(false);
          }
        }

        // Fallback to regular search if no AI results
        if (plants.length === 0 && query) {
          const path = `/api/plants/search?query=${encodeURIComponent(query)}`;
          const data = await fetchJson(path);
          setPlants(Array.isArray(data) ? data : []);
        }
        
        // If still no results, get all plants
        if (plants.length === 0) {
          const data = await fetchJson('/api/plants');
          setPlants(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching plants:', error);
        try {
          const path = query ? `/api/plants/search?query=${encodeURIComponent(query)}` : '/api/plants';
          const data = await fetchJson(path);
          setPlants(Array.isArray(data) ? data : []);
        } catch (fallbackError) {
          setPlants([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPlants();
  }, [query]);

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(searchTerm.trim() ? `/search?q=${encodeURIComponent(searchTerm)}` : '/search');
  };

  return (
    <div className="min-h-screen px-5 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="botanical-shell p-8">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--leaf)] transition hover:text-[var(--leaf-deep)]"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/70">Garden search</p>
              <h1 className="botanical-title mt-3 text-5xl text-[var(--ink)] break-word">
                {query ? `Results for "${query}"` : 'All Plants'}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">
                {aiThinking ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-[var(--leaf)]" />
                    AI is thinking...
                  </span>
                ) : aiHint ? (
<span className="flex flex-wrap items-center gap-2">
                      <Sparkles size={14} className="text-[var(--gold)]" />
                      <span className="font-semibold text-[var(--leaf-deep)]">Here's what AI recommended for you:</span>
                      <span className="break-words">{aiHint}</span>
                    </span>
                ) : (
                  <>
                    Search by ailment, mood, culinary use, symptom phrases, or plain-language questions. 
                    <span className="text-[var(--leaf)] font-semibold">AI search</span> automatically matches symptoms and nicknames.
                  </>
                )}
              </p>
            </div>

            <form onSubmit={handleSearch} className="flex w-full max-w-xl flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Try: what helps with cough, stress tea, herbs for skin..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="botanical-input flex-1"
              />
              <button className="botanical-button min-w-36">
                <Search size={16} />
                Search
              </button>
            </form>
          </div>
        </section>

        {loading ? (
          <div className="botanical-shell p-12 text-center text-[var(--muted)]">Loading your garden...</div>
        ) : plants.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {plants.map((plant) => (
              <Link key={plant._id} to={`/plant/${plant._id}`} className="group">
                <div className="botanical-card overflow-hidden">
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
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(20,36,25,0.58)] via-transparent to-transparent" />
                  </div>
                  <div className="p-5">
                    <h3 className="botanical-title text-2xl text-[var(--ink)]">{plant.name}</h3>
                    <p className="mt-1 text-sm italic text-[var(--leaf)]/80">{getPlantScientificName(plant)}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {[plant.category, ...(plant.ailments || [])].filter(Boolean).slice(0, 3).map((tag, index) => (
                        <span key={`${tag}-${index}`} className="botanical-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="botanical-shell p-12 text-center">
            <p className="text-xl italic text-[var(--muted)]">No plants matched this search.</p>
            <button onClick={() => navigate('/search')} className="mt-5 text-sm font-bold text-[var(--leaf)] underline">
              View the full garden
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResultsPage;
