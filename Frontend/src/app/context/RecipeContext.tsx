import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { Recipe } from '../../types';

interface RecipeState {
  savedRecipes: Recipe[];
}

type RecipeAction =
  | { type: 'SAVE'; payload: Recipe }
  | { type: 'UNSAVE'; payload: string };

function recipeReducer(state: RecipeState, action: RecipeAction): RecipeState {
  switch (action.type) {
    case 'SAVE':
      if (state.savedRecipes.some((r) => r.id === action.payload.id)) return state;
      return { savedRecipes: [...state.savedRecipes, action.payload] };
    case 'UNSAVE':
      return { savedRecipes: state.savedRecipes.filter((r) => r.id !== action.payload) };
  }
}

interface RecipeContextType {
  savedRecipes: Recipe[];
  saveRecipe: (recipe: Recipe) => void;
  unsaveRecipe: (id: string) => void;
  isRecipeSaved: (id: string) => boolean;
}

const RecipeContext = createContext<RecipeContextType | undefined>(undefined);

export function RecipeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(recipeReducer, { savedRecipes: [] });

  const saveRecipe = (recipe: Recipe) => dispatch({ type: 'SAVE', payload: recipe });
  const unsaveRecipe = (id: string) => dispatch({ type: 'UNSAVE', payload: id });
  const isRecipeSaved = (id: string) => state.savedRecipes.some((r) => r.id === id);

  return (
    <RecipeContext.Provider value={{ savedRecipes: state.savedRecipes, saveRecipe, unsaveRecipe, isRecipeSaved }}>
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipes(): RecipeContextType {
  const ctx = useContext(RecipeContext);
  if (!ctx) throw new Error('useRecipes must be used within RecipeProvider');
  return ctx;
}
