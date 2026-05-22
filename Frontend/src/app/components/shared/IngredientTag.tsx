import { X } from 'lucide-react';

interface IngredientTagProps {
  label: string;
  onRemove: () => void;
}

export default function IngredientTag({ label, onRemove }: IngredientTagProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-[#FF6B35] text-white rounded-lg">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        className="hover:bg-white/20 rounded-full p-0.5 transition-colors"
        aria-label={`${label} entfernen`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
