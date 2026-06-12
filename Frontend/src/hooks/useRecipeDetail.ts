import { useCallback } from 'react';
import { useRecipes } from '../app/context/RecipeContext';

export function useRecipeDetail(id: string | undefined) {
  const { searchResults, savedRecipes, saveRecipe, unsaveRecipe, isRecipeSaved } = useRecipes();

  const detail = id
    ? (searchResults.find((r) => r.id === id) ?? savedRecipes.find((r) => r.id === id) ?? null)
    : null;

  const saved = id ? isRecipeSaved(id) : false;

  const toggleSave = useCallback(() => {
    if (!id || !detail) return;
    if (saved) {
      unsaveRecipe(id);
    } else {
      saveRecipe(detail);
    }
  }, [id, detail, saved, saveRecipe, unsaveRecipe]);

  return { detail, saved, toggleSave };
}
