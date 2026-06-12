import { useNavigate } from 'react-router';
import { useRecipes } from '../context/RecipeContext';
import AppHeader from './shared/AppHeader';
import RecipeCard from './shared/RecipeCard';

export default function ResultsScreen() {
  const navigate = useNavigate();
  const { searchResults, searchError } = useRecipes();

  return (
    <div className="min-h-screen bg-white">
      <AppHeader
        title="Gefundene Rezepte"
        onBack={() => navigate('/search')}
      />

      <div className="px-6 py-6">
        {searchError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 text-red-700 text-sm">
            {searchError}
          </div>
        )}

        {searchResults.length === 0 && !searchError ? (
          <p className="text-gray-500 text-center mt-16">Keine Rezepte gefunden.</p>
        ) : (
          <div className="space-y-4">
            {searchResults.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onClick={() => navigate(`/recipe/${recipe.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
