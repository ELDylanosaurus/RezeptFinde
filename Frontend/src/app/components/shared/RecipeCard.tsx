import { Clock, ChefHat } from 'lucide-react';
import type { Recipe } from '../../../types';

interface RecipeCardProps {
  recipe: Recipe;
  onClick: () => void;
  variant?: 'full' | 'compact';
}

export default function RecipeCard({ recipe, onClick, variant = 'full' }: RecipeCardProps) {
  if (variant === 'compact') {
    return (
      <div
        onClick={onClick}
        className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl hover:shadow-md transition-shadow cursor-pointer"
      >
        <img
          src={recipe.image}
          alt={recipe.title}
          className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-gray-900 truncate">{recipe.title}</h4>
          <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
            <Clock className="w-3 h-3" />
            <span>{recipe.time}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
    >
      <img src={recipe.image} alt={recipe.title} className="w-full h-48 object-cover" />
      <div className="p-4">
        <h4 className="text-lg font-semibold text-gray-900 mb-1">{recipe.title}</h4>
        <p className="text-sm text-gray-600 mb-3">{recipe.description}</p>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{recipe.time}</span>
          </div>
          <div className="flex items-center gap-1">
            <ChefHat className="w-4 h-4" />
            <span>{recipe.difficulty}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
