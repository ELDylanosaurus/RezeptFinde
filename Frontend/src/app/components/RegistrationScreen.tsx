import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useAuthForm } from '../../hooks/useAuthForm';
import FormInput from './shared/FormInput';

export default function RegistrationScreen() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const config = useMemo(
    () => ({
      name: {
        initial: '',
        validate: (v: string) =>
          v.trim().length < 2 ? 'Name muss mindestens 2 Zeichen haben' : undefined,
      },
      email: {
        initial: '',
        validate: (v: string) =>
          !v.includes('@') ? 'Bitte eine gültige E-Mail eingeben' : undefined,
      },
      password: {
        initial: '',
        validate: (v: string) =>
          v.length < 6 ? 'Mindestens 6 Zeichen erforderlich' : undefined,
      },
      confirmPassword: {
        initial: '',
        validate: (v: string, all: Record<string, string>) =>
          v !== all.password ? 'Passwörter stimmen nicht überein' : undefined,
      },
    }),
    []
  );

  const { values, errors, handleChange, validate } = useAuthForm(config);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    login({ name: values.name, email: values.email });
    navigate('/search');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Rezept-Finder</h1>
          <div className="w-16 h-16 mx-auto mt-4 bg-[#FF6B35] rounded-full flex items-center justify-center">
            <span className="text-3xl">🍳</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <FormInput
            id="name"
            label="Name"
            value={values.name}
            onChange={handleChange('name')}
            placeholder="Dein Name"
            error={errors.name}
          />
          <FormInput
            id="email"
            label="E-Mail"
            type="email"
            value={values.email}
            onChange={handleChange('email')}
            placeholder="deine@email.de"
            error={errors.email}
          />
          <FormInput
            id="password"
            label="Passwort"
            type="password"
            value={values.password}
            onChange={handleChange('password')}
            placeholder="••••••••"
            error={errors.password}
          />
          <FormInput
            id="confirmPassword"
            label="Passwort wiederholen"
            type="password"
            value={values.confirmPassword}
            onChange={handleChange('confirmPassword')}
            placeholder="••••••••"
            error={errors.confirmPassword}
          />

          <button
            type="submit"
            className="w-full bg-[#FF6B35] text-white py-3.5 rounded-xl hover:bg-[#E55A2B] transition-colors"
          >
            Registrieren
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-[#FF6B35] transition-colors"
          >
            Schon ein Konto? <span className="underline">Anmelden</span>
          </button>
        </div>
      </div>
    </div>
  );
}
