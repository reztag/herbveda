import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info, Leaf, Loader2, Search } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';

const Identify = () => {
  const navigate = useNavigate();
  const [preview, setPreview] = useState(null);
  const [base64, setBase64] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageSelect = (url, base64Str) => {
    setPreview(url);
    setBase64(base64Str);
    setResult(null);
  };

  const clearImage = () => {
    setPreview(null);
    setBase64('');
    setResult(null);
  };

  const startAnalysis = async () => {
    if (!base64) return;
    setLoading(true);

    try {
      const API_KEY = 'NHkBSdvg8nsdgm7DE9IrArdLHWPS8D8lGjBPQzvp6o8HIA7JmG';

      const response = await fetch('https://api.plant.id/v2/identify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Api-Key': API_KEY,
        },
        body: JSON.stringify({
          images: [base64],
          organs: ['leaf', 'flower', 'fruit'],
          plant_details: ['common_names', 'wiki_description'],
        }),
      });

      if (!response.ok) throw new Error('API call rejected');

      const data = await response.json();
      if (data.suggestions?.length) {
        setResult(data.suggestions[0]);
      }
    } catch (error) {
      console.error('AI Error:', error);
      alert('Error identifying plant. Ensure image is clear and API key is valid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-5 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="botanical-shell p-8">
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/72">AI botanical scanner</p>
          <h1 className="botanical-title mt-3 text-5xl text-[var(--ink)]">Identify a plant from a photo</h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">
            The visual polish now matches the rest of the garden: softer panels, richer spacing, and clearer feedback around the scan flow.
          </p>
        </section>

        <section className="grid gap-8 lg:grid-cols-[0.88fr,1.12fr]">
          <div className="space-y-6">
            <div className="botanical-shell p-6">
              <ImageUploader
                onImageSelect={handleImageSelect}
                selectedImage={preview}
                clearImage={clearImage}
                label="Upload a leaf or flower photo"
                helperText="A sharp, well-lit image gives the scanner a better chance of finding the right match."
              />
            </div>

            <button
              onClick={startAnalysis}
              disabled={!base64 || loading}
              className="botanical-button w-full justify-center py-5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={18} />}
              {loading ? 'Analyzing botanical DNA...' : 'Scan this plant'}
            </button>
          </div>

          <div className="botanical-shell p-8">
            {result ? (
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] ${result.probability > 0.7 ? 'bg-[var(--leaf)] text-white' : 'bg-[var(--gold)]/85 text-[var(--ink)]'}`}>
                    {(result.probability * 100).toFixed(0)}% match
                  </span>
                  {result.probability < 0.7 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.16em] text-[#9d6728]">
                      <AlertTriangle size={12} />
                      Low confidence
                    </span>
                  ) : null}
                </div>

                <h2 className="botanical-title mt-6 text-5xl capitalize text-[var(--ink)]">{result.plant_name}</h2>
                <p className="mt-3 text-base italic text-[var(--leaf)]/80">
                  Commonly known as {result.plant_details?.common_names?.slice(0, 2).join(', ') || 'an unidentified herbal friend'}.
                </p>

                <div className="mt-8 rounded-[1.8rem] border border-[var(--line)] bg-white/76 p-6">
                  <div className="flex items-start gap-4">
                    <div className="rounded-2xl bg-[var(--leaf-soft)] p-3 text-[var(--leaf)]">
                      <Info size={24} />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/72">Medicinal context</h4>
                      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                        Markers for {result.plant_name} were identified. Search the HerbVeda database to see if you already have verified uses or notes for it.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/search?q=${encodeURIComponent(result.plant_name)}`)}
                  className="botanical-button mt-6 w-full justify-center"
                >
                  <Search size={16} />
                  Find in HerbVeda
                </button>
              </div>
            ) : (
              <div className="flex min-h-[32rem] flex-col items-center justify-center text-center">
                <Leaf size={96} className="text-[var(--leaf)]/24" />
                <p className="mt-6 text-[11px] font-black uppercase tracking-[0.28em] text-[var(--leaf-deep)]/68">Awaiting visual input</p>
                <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--muted)]">
                  Drop in a plant image to reveal the most likely species match and jump into the library from there.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Identify;
