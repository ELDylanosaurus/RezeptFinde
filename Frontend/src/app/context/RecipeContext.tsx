import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';
import type { RecipeResult } from '../../types';

interface RecipeState {
  savedRecipes: RecipeResult[];
  searchResults: RecipeResult[];
  isSearching: boolean;
  searchError: string | null;
}

type RecipeAction =
  | { type: 'SAVE'; payload: RecipeResult }
  | { type: 'UNSAVE'; payload: string }
  | { type: 'SEARCH_START' }
  | { type: 'SEARCH_SUCCESS'; payload: RecipeResult[] }
  | { type: 'SEARCH_ERROR'; payload: string };

function recipeReducer(state: RecipeState, action: RecipeAction): RecipeState {
  switch (action.type) {
    case 'SAVE':
      if (state.savedRecipes.some((r) => r.id === action.payload.id)) return state;
      return { ...state, savedRecipes: [...state.savedRecipes, action.payload] };
    case 'UNSAVE':
      return { ...state, savedRecipes: state.savedRecipes.filter((r) => r.id !== action.payload) };
    case 'SEARCH_START':
      return { ...state, isSearching: true, searchError: null };
    case 'SEARCH_SUCCESS':
      return { ...state, isSearching: false, searchResults: action.payload };
    case 'SEARCH_ERROR':
      return { ...state, isSearching: false, searchError: action.payload };
  }
}

interface RecipeContextType {
  savedRecipes: RecipeResult[];
  searchResults: RecipeResult[];
  isSearching: boolean;
  searchError: string | null;
  saveRecipe: (recipe: RecipeResult) => void;
  unsaveRecipe: (id: string) => void;
  isRecipeSaved: (id: string) => boolean;
  searchMenu: (ingredients: string[]) => Promise<void>;
}

const RecipeContext = createContext<RecipeContextType | undefined>(undefined);

const BACKEND_URL = 'http://localhost:5050';

export function RecipeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(recipeReducer, {
    savedRecipes: [],
    searchResults: [],
    isSearching: false,
    searchError: null,
  });

  const saveRecipe = (recipe: RecipeResult) => dispatch({ type: 'SAVE', payload: recipe });
  const unsaveRecipe = (id: string) => dispatch({ type: 'UNSAVE', payload: id });
  const isRecipeSaved = (id: string) => state.savedRecipes.some((r) => r.id === id);

  const searchMenu = useCallback(async (ingredients: string[]) => {
    dispatch({ type: 'SEARCH_START' });
    try {
      const response = await fetch(`${BACKEND_URL}/api/recipes/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error ?? `Fehler ${response.status}`);
      }

      const data = await response.json() as { recipes: RecipeResult[] };
      dispatch({ type: 'SEARCH_SUCCESS', payload: data.recipes });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unbekannter Fehler';
      dispatch({ type: 'SEARCH_ERROR', payload: message });
    }
  }, []);

  return (
    <RecipeContext.Provider
      value={{
        savedRecipes: state.savedRecipes,
        searchResults: state.searchResults,
        isSearching: state.isSearching,
        searchError: state.searchError,
        saveRecipe,
        unsaveRecipe,
        isRecipeSaved,
        searchMenu,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipes(): RecipeContextType {
  const ctx = useContext(RecipeContext);
  if (!ctx) throw new Error('useRecipes must be used within RecipeProvider');
  return ctx;
}
