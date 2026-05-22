import { useCallback } from 'react';
import { useRecipes } from '../app/context/RecipeContext';
import { RECIPE_DETAILS } from '../data/recipes';

export function useRecipeDetail(id: string | undefined) {
  const { saveRecipe, unsaveRecipe, isRecipeSaved } = useRecipes();

  const detail = id ? (RECIPE_DETAILS[id] ?? null) : null;
  const saved = id ? isRecipeSaved(id) : false;

  const toggleSave = useCallback(() => {
    if (!id || !detail) return;
    if (saved) {
      unsaveRecipe(id);
    } else {
      saveRecipe({
        id,
        title: detail.title,
        time: detail.time,
        difficulty: detail.difficulty,
        image: detail.image,
        description: 'Leckeres Rezept',
      });
    }
  }, [id, detail, saved, saveRecipe, unsaveRecipe]);

  return { detail, saved, toggleSave };
}
