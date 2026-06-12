import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Clock, ChefHat, Bookmark, BookmarkCheck } from 'lucide-react';
import { useRecipeDetail } from '../../hooks/useRecipeDetail';

export default function RecipeDetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { detail, saved, toggleSave } = useRecipeDetail(id);

  if (!detail) return null;

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="relative">
        <div className="w-full h-48 bg-orange-50 flex items-center justify-center text-8xl">
          {detail.emoji}
        </div>
        <button
          onClick={() => navigate('/results')}
          className="absolute top-4 left-4 p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 transition-colors"
          aria-label="Zurück"
        >
          <ArrowLeft className="w-5 h-5 text-gray-900" />
        </button>
      </div>

      <div className="px-6 py-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{detail.title}</h1>

        <div className="flex items-center gap-3 mb-8">
          <div className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 rounded-lg">
            <Clock className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-gray-700">{detail.time}</span>
          </div>
          <div className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 rounded-lg">
            <ChefHat className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-gray-700">{detail.difficulty}</span>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Zutaten</h2>
          <ul className="space-y-2">
            {detail.ingredients.map((ingredient, index) => (
              <li key={index} className="flex items-start">
                <span className="text-[#FF6B35] mr-3">•</span>
                <span className="text-gray-700">{ingredient}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Zubereitung</h2>
          <ol className="space-y-3">
            {detail.steps.map((step, index) => (
              <li key={index} className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 bg-[#FF6B35] text-white rounded-full flex items-center justify-center text-sm mr-3">
                  {index + 1}
                </span>
                <span className="text-gray-700 pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
        <button
          onClick={toggleSave}
          className={`w-full py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 ${
            saved
              ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              : 'bg-[#FF6B35] text-white hover:bg-[#E55A2B]'
          }`}
        >
          {saved ? (
            <>
              <BookmarkCheck className="w-5 h-5" />
              Gespeichert
            </>
          ) : (
            <>
              <Bookmark className="w-5 h-5" />
              Speichern
            </>
          )}
        </button>
      </div>
    </div>
  );
}
