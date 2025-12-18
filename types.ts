
export enum OutfitStyle {
  CASUAL = 'Casual',
  BUSINESS = 'Business',
  NIGHT_OUT = 'Night Out'
}

export interface OutfitSuggestion {
  style: OutfitStyle;
  imageUrl: string;
  description: string;
}

export interface ItemAnalysis {
  name: string;
  colorPalette: string[];
  description: string;
  category: string;
}

export interface AppState {
  originalImage: string | null;
  analysis: ItemAnalysis | null;
  outfits: OutfitSuggestion[];
  isLoading: boolean;
  status: string;
}
