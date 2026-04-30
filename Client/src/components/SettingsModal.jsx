import React, { useState, useEffect } from 'react';
import { Leaf, X, Loader2 } from 'lucide-react';

const CONTRIBUTORS = ['Vasu Tyagi', 'Tanish Agarwal', 'Tanish Giri', 'Vansh Sharma'];

const MODEL_OPTIONS = [
  { value: 'gemini', label: 'Gemini API', description: 'Use Google Gemini for AI responses' },
  { value: 'ollama', label: 'Ollama (Local)', description: 'Use a local Ollama model' },
];

const SettingsModal = ({ isOpen, onClose }) => {
  const [selectedModel, setSelectedModel] = useState(() => {
    return localStorage.getItem('herbveda.model') || 'gemini';
  });
  const [geminiKey, setGeminiKey] = useState(() => {
    return localStorage.getItem('herbveda.geminiKey') || '';
  });
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [ollamaModels, setOllamaModels] = useState([]);
  const [selectedOllamaModel, setSelectedOllamaModel] = useState(() => {
    return localStorage.getItem('herbveda.ollamaModel') || '';
  });
  const [loadingModels, setLoadingModels] = useState(false);

  useEffect(() => {
    localStorage.setItem('herbveda.model', selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    if (geminiKey) {
      localStorage.setItem('herbveda.geminiKey', geminiKey);
    }
  }, [geminiKey]);

  useEffect(() => {
    if (selectedOllamaModel) {
      localStorage.setItem('herbveda.ollamaModel', selectedOllamaModel);
    }
}, [selectedOllamaModel]);

  const fetchOllamaModels = async () => {
    setLoadingModels(true);
    try {
      const response = await fetch('http://localhost:11434/api/tags');
      const data = await response.json();
      if (data.models && data.models.length > 0) {
        setOllamaModels(data.models.map(m => m.name));
      }
    } catch (error) {
      console.error('Failed to fetch Ollama models:', error);
      setOllamaModels([]);
    } finally {
      setLoadingModels(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-[rgba(32,50,40,0.45)] backdrop-blur-sm" onClick={onClose} />
      <div className="botanical-shell relative flex max-h-[90vh] w-[min(92vw,28rem)] flex-col rounded-[2rem] border-[rgba(47,122,69,0.18)] bg-[rgba(255,250,243,0.97)] p-6 overflow-y-auto">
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
          <h2 className="botanical-title mt-4 text-3xl text-[var(--leaf-deep)]">HerbVeda</h2>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Ayurvedic Garden Companion</p>
        </div>

        <div className="mt-5">
          <div className="mb-4 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-[var(--muted)]">
            <Leaf size={12} />
            Contributors
          </div>
          <div className="flex flex-wrap gap-2">
            {CONTRIBUTORS.map((contributor) => (
              <span
                key={contributor}
                className="rounded-full border border-[rgba(47,122,69,0.15)] bg-[rgba(231,241,217,0.6)] px-3 py-1.5 text-xs font-semibold text-[var(--leaf-deep)]"
              >
                {contributor}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 border-t border-[var(--line)] pt-5">
          <div className="mb-4 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-[var(--muted)]">
            <Leaf size={12} />
            AI Model Selection
          </div>

          <div className="space-y-3">
            {MODEL_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedModel(option.value)}
                className={`w-full rounded-[1.2rem] border p-4 text-left transition ${
                  selectedModel === option.value
                    ? 'border-[rgba(47,122,69,0.35)] bg-[linear-gradient(135deg,rgba(220,236,204,0.7),rgba(231,241,217,0.6))] shadow-sm'
                    : 'border-transparent bg-white/60 hover:bg-white/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                      selectedModel === option.value
                        ? 'border-[var(--leaf-deep)] bg-[var(--leaf)]'
                        : 'border-[var(--muted)]'
                    }`}
                  >
                    {selectedModel === option.value && <div className="h-2 w-2 rounded-full bg-white" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--leaf-deep)]">{option.label}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--muted)]">{option.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {selectedModel === 'gemini' && (
            <div className="mt-4">
              <button
                onClick={() => setShowKeyInput(!showKeyInput)}
                className="text-xs font-bold text-[var(--leaf)] transition hover:text-[var(--leaf-deep)]"
              >
                {showKeyInput ? 'Hide API Key' : 'Set API Key'}
              </button>
              {showKeyInput && (
                <div className="space-y-2">
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="Enter your Gemini API key..."
                    className="botanical-input mt-3 !rounded-xl text-sm"
                  />
                  <button
                    onClick={() => {
                      localStorage.setItem('herbveda.geminiKey', geminiKey);
                      setShowKeyInput(false);
                    }}
                    className="botanical-button w-full py-2.5 text-xs"
                  >
                    Save API Key
                  </button>
                </div>
              )}
            </div>
          )}

{selectedModel === 'ollama' && (
            <div className="mt-4">
              <div className="rounded-xl border border-[rgba(47,122,69,0.12)] bg-white/60 p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-[var(--leaf-deep)]">Ollama Model</p>
                  <button
                    onClick={fetchOllamaModels}
                    disabled={loadingModels}
                    className="text-xs font-bold text-[var(--leaf)] hover:text-[var(--leaf-deep)] flex items-center gap-1"
                  >
                    {loadingModels ? (
                      <span className="flex items-center gap-1">
                        <Loader2 size={12} className="animate-spin" />
                        Loading...
                      </span>
                    ) : (
                      <span>↻ Refresh</span>
                    )}
                  </button>
                </div>
                
                {ollamaModels.length > 0 ? (
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {ollamaModels.map((model) => (
                      <button
                        key={model}
                        onClick={() => setSelectedOllamaModel(model)}
                        className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
                          selectedOllamaModel === model
                            ? 'border-[var(--leaf)] bg-[var(--leaf-soft)] text-[var(--leaf-deep)] font-semibold'
                            : 'border-transparent bg-white/50 hover:bg-white text-[var(--muted)]'
                        }`}
                      >
                        {selectedOllamaModel === model && '✓ '}
                        {model}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--muted)] py-2">
                    Click refresh to load your local Ollama models
                  </p>
                )}

                {selectedOllamaModel && (
                  <div className="mt-3 pt-3 border-t border-[var(--line)]">
                    <p className="text-xs font-semibold text-[var(--leaf-deep)]">✓ Active: {selectedOllamaModel}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;