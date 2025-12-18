
import React, { useState } from 'react';
import { OutfitSuggestion } from '../types';
import { editOutfitImage } from '../services/geminiService';

interface OutfitCardProps {
  outfit: OutfitSuggestion;
  onUpdate: (newUrl: string) => void;
}

const OutfitCard: React.FC<OutfitCardProps> = ({ outfit, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleEdit = async () => {
    if (!editPrompt.trim()) return;
    setIsProcessing(true);
    try {
      const newImage = await editOutfitImage(outfit.imageUrl, editPrompt);
      onUpdate(newImage);
      setEditPrompt('');
      setIsEditing(false);
    } catch (error) {
      console.error("Editing failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-lg overflow-hidden flat-lay-shadow transition-transform hover:scale-[1.02] duration-300">
      <div className="relative group aspect-square bg-neutral-100">
        <img 
          src={outfit.imageUrl} 
          alt={outfit.style} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button 
            onClick={() => setIsEditing(true)}
            className="bg-white text-black px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 hover:bg-neutral-100"
          >
            <i className="fa-solid fa-wand-magic-sparkles"></i>
            Modify Outfit
          </button>
        </div>
      </div>
      
      <div className="p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs uppercase tracking-widest text-neutral-400 font-semibold">{outfit.style}</span>
        </div>
        <p className="text-sm text-neutral-600 leading-relaxed italic">
          "{outfit.description}"
        </p>
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-xl font-serif font-bold mb-4">Edit Outfit Style</h3>
            <p className="text-sm text-neutral-500 mb-4">
              Suggest changes like "Add a leather jacket", "Change shoes to white sneakers", or "Add a retro vintage filter".
            </p>
            <textarea
              className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-black outline-none h-24 mb-4"
              placeholder="e.g., Switch the heels to elegant ballet flats..."
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setIsEditing(false)}
                className="flex-1 py-3 border border-neutral-200 rounded-xl font-medium hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                disabled={isProcessing}
                onClick={handleEdit}
                className="flex-1 py-3 bg-black text-white rounded-xl font-medium hover:bg-neutral-800 disabled:bg-neutral-400 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <i className="fa-solid fa-spinner animate-spin"></i>
                    Styling...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-check"></i>
                    Apply Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OutfitCard;
