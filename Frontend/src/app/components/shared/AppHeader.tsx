import { ArrowLeft, LogOut } from 'lucide-react';

interface AppHeaderProps {
  title: string;
  onBack?: () => void;
  onLogout?: () => void;
}

export default function AppHeader({ title, onBack, onLogout }: AppHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Zurück"
          >
            <ArrowLeft className="w-5 h-5 text-gray-900" />
          </button>
        )}
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      </div>

      {onLogout && (
        <button
          onClick={onLogout}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Abmelden"
        >
          <LogOut className="w-5 h-5 text-gray-600" />
        </button>
      )}
    </div>
  );
}
