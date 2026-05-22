import { useNavigate } from 'react-router';
import { SAMPLE_RECIPES } from '../../data/recipes';
import AppHeader from './shared/AppHeader';
import RecipeCard from './shared/RecipeCard';

export default function ResultsScreen() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      <AppHeader
        title="Gefundene Rezepte"
        onBack={() => navigate('/search')}
      />

      <div className="px-6 py-6">
        <div className="space-y-4">
          {SAMPLE_RECIPES.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onClick={() => navigate(`/recipe/${recipe.id}`)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
