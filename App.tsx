
import React, { useState, useCallback } from 'react';
import { OutfitStyle, OutfitSuggestion, ItemAnalysis, AppState } from './types';
import { analyzeItem, generateOutfit } from './services/geminiService';
import OutfitCard from './components/OutfitCard';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    originalImage: null,
    analysis: null,
    outfits: [],
    isLoading: false,
    status: '',
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        setState(prev => ({ ...prev, originalImage: base64, outfits: [], analysis: null }));
        await processItem(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const processItem = async (image: string) => {
    setState(prev => ({ ...prev, isLoading: true, status: 'Analyzing your item...' }));
    
    try {
      // 1. Analysis
      const analysis = await analyzeItem(image);
      setState(prev => ({ ...prev, analysis, status: 'Creating outfit variations...' }));

      // 2. Generate 3 outfits
      const styles = [OutfitStyle.CASUAL, OutfitStyle.BUSINESS, OutfitStyle.NIGHT_OUT];
      const outfits: OutfitSuggestion[] = [];

      for (const style of styles) {
        setState(prev => ({ ...prev, status: `Designing your ${style} look...` }));
        const result = await generateOutfit(image, analysis, style);
        outfits.push({
          style,
          imageUrl: result.imageUrl,
          description: result.description
        });
      }

      setState(prev => ({ ...prev, outfits, isLoading: false, status: '' }));
    } catch (error) {
      console.error("Processing failed:", error);
      setState(prev => ({ ...prev, isLoading: false, status: 'Error processing. Please try again.' }));
    }
  };

  const updateOutfitImage = (index: number, newUrl: string) => {
    setState(prev => {
      const newOutfits = [...prev.outfits];
      newOutfits[index] = { ...newOutfits[index], imageUrl: newUrl };
      return { ...prev, outfits: newOutfits };
    });
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-[#fcfbf7]/80 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white">
              <i className="fa-solid fa-gem text-lg"></i>
            </div>
            <h1 className="text-2xl font-serif font-bold tracking-tight">LUMIÈRE</h1>
          </div>
          <div className="hidden md:flex gap-8 text-sm font-medium uppercase tracking-widest text-neutral-500">
            <a href="#" className="hover:text-black transition-colors">Style Guide</a>
            <a href="#" className="hover:text-black transition-colors">Moodboard</a>
            <a href="#" className="hover:text-black transition-colors">Wardrobe</a>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-12">
        {/* Hero Section */}
        {!state.originalImage && (
          <section className="text-center py-20">
            <h2 className="text-5xl md:text-7xl font-serif mb-6 max-w-3xl mx-auto leading-tight">
              Elevate every piece in your wardrobe.
            </h2>
            <p className="text-neutral-500 text-lg md:text-xl mb-12 max-w-2xl mx-auto">
              Upload a photo of a single item, and let our AI stylist create curated high-end looks for every occasion.
            </p>
            
            <label className="inline-block cursor-pointer">
              <div className="bg-black text-white px-10 py-5 rounded-full text-lg font-medium hover:bg-neutral-800 transition-all flex items-center gap-3 shadow-xl hover:shadow-2xl active:scale-95">
                <i className="fa-solid fa-camera"></i>
                Start Your Style Transformation
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
            </label>
          </section>
        )}

        {state.originalImage && (
          <div className="space-y-16">
            {/* Analysis Section */}
            <div className="grid md:grid-cols-2 gap-12 items-start">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-100 shadow-2xl relative">
                <img 
                  src={state.originalImage} 
                  alt="Original Item" 
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => setState({ originalImage: null, analysis: null, outfits: [], isLoading: false, status: '' })}
                  className="absolute top-4 right-4 bg-white/90 backdrop-blur-md w-10 h-10 rounded-full flex items-center justify-center text-black hover:bg-white transition-colors"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <div className="py-6">
                {state.analysis ? (
                  <div className="space-y-8 animate-in fade-in duration-700">
                    <div>
                      <span className="text-xs uppercase tracking-[0.2em] text-neutral-400 font-bold">Analyzed Item</span>
                      <h2 className="text-4xl font-serif font-bold mt-2">{state.analysis.name}</h2>
                    </div>
                    <p className="text-neutral-600 text-lg leading-relaxed italic">
                      "{state.analysis.description}"
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {state.analysis.colorPalette.map((color, i) => (
                        <div key={i} className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-neutral-100 text-sm font-medium shadow-sm">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color.toLowerCase() }}></div>
                          {color}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8 animate-pulse">
                    <div className="h-8 bg-neutral-200 rounded w-1/4"></div>
                    <div className="h-12 bg-neutral-200 rounded w-3/4"></div>
                    <div className="space-y-3">
                      <div className="h-4 bg-neutral-200 rounded"></div>
                      <div className="h-4 bg-neutral-200 rounded"></div>
                      <div className="h-4 bg-neutral-200 rounded w-5/6"></div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Outfits Grid */}
            <div>
              <div className="flex items-end justify-between mb-8 border-b border-neutral-200 pb-6">
                <div>
                  <h3 className="text-3xl font-serif font-bold">Curated Ensembles</h3>
                  <p className="text-neutral-500 mt-2">Personalized flat-lays generated just for you.</p>
                </div>
                {state.isLoading && (
                  <div className="flex items-center gap-3 text-neutral-500 font-medium">
                    <i className="fa-solid fa-spinner animate-spin"></i>
                    <span>{state.status}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {state.outfits.length > 0 ? (
                  state.outfits.map((outfit, index) => (
                    <OutfitCard 
                      key={index} 
                      outfit={outfit} 
                      onUpdate={(newUrl) => updateOutfitImage(index, newUrl)}
                    />
                  ))
                ) : (
                  // Loading skeletons for outfits
                  [1, 2, 3].map((i) => (
                    <div key={i} className="bg-white rounded-lg overflow-hidden border border-neutral-100 p-4 space-y-4">
                      <div className="aspect-square bg-neutral-100 rounded animate-pulse"></div>
                      <div className="h-4 bg-neutral-100 rounded w-1/4 animate-pulse"></div>
                      <div className="h-12 bg-neutral-100 rounded animate-pulse"></div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-20 border-t border-neutral-200 py-12 text-center text-neutral-400 text-xs uppercase tracking-widest">
        &copy; 2024 Lumière Stylist AI &bull; Powered by Gemini 2.5 & 3.0
      </footer>
    </div>
  );
};

export default App;
