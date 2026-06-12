import { useNavigate } from 'react-router';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRecipes } from '../context/RecipeContext';
import { useIngredients } from '../../hooks/useIngredients';
import AppHeader from './shared/AppHeader';
import IngredientTag from './shared/IngredientTag';
import RecipeCard from './shared/RecipeCard';

export default function SearchScreen() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { savedRecipes, searchMenu, isSearching } = useRecipes();
  const { ingredients, input, setInput, add, remove } = useIngredients();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = async () => {
    if (ingredients.length === 0) return;
    await searchMenu(ingredients);
    navigate('/results');
  };

  return (
    <div className="min-h-screen bg-white">
      <AppHeader title="Rezept-Finder" onLogout={handleLogout} />

      <div className="px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Was hast du da?</h1>
          <p className="text-gray-600">Gib deine Zutaten ein</p>
        </div>

        <div className="mb-8">
          {ingredients.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {ingredients.map((ingredient, index) => (
                <IngredientTag
                  key={index}
                  label={ingredient}
                  onRemove={() => remove(index)}
                />
              ))}
            </div>
          )}

          <form onSubmit={add} className="mb-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="z.B. Tomaten"
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent mb-3"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="w-full bg-white border-2 border-[#FF6B35] text-[#FF6B35] py-3 rounded-xl hover:bg-[#FF6B35] hover:text-white transition-colors disabled:border-gray-300 disabled:text-gray-300 disabled:cursor-not-allowed disabled:hover:bg-white"
            >
              Zutat hinzufügen
            </button>
          </form>

          <button
            onClick={handleSearch}
            disabled={ingredients.length === 0 || isSearching}
            className="w-full bg-[#FF6B35] text-white py-4 rounded-xl hover:bg-[#E55A2B] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSearching ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Rezepte werden generiert…
              </>
            ) : (
              'Rezepte finden'
            )}
          </button>
        </div>

        <div className="flex justify-end mb-8">
          <button
            onClick={() => navigate('/casino')}
            className="text-gray-400 text-xs hover:text-gray-600 transition-colors"
          >
            🎰 Casino
          </button>
        </div>

        {savedRecipes.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Bookmark className="w-5 h-5 text-[#FF6B35]" />
              <h3 className="text-lg font-semibold text-gray-900">Gespeicherte Rezepte</h3>
            </div>
            <div className="space-y-3">
              {savedRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  variant="compact"
                  onClick={() => navigate(`/recipe/${recipe.id}`)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
