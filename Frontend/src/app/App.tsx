import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import { RecipeProvider } from './context/RecipeContext';
import { withAuth } from '../hoc/withAuth';
import LoginScreen from './components/LoginScreen';
import RegistrationScreen from './components/RegistrationScreen';
import SearchScreen from './components/SearchScreen';
import ResultsScreen from './components/ResultsScreen';
import RecipeDetailScreen from './components/RecipeDetailScreen';

const ProtectedSearchScreen = withAuth(SearchScreen);
const ProtectedResultsScreen = withAuth(ResultsScreen);
const ProtectedRecipeDetailScreen = withAuth(RecipeDetailScreen);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RecipeProvider>
          <div className="min-h-screen bg-white">
            <Routes>
              <Route path="/" element={<LoginScreen />} />
              <Route path="/register" element={<RegistrationScreen />} />
              <Route path="/search" element={<ProtectedSearchScreen />} />
              <Route path="/results" element={<ProtectedResultsScreen />} />
              <Route path="/recipe/:id" element={<ProtectedRecipeDetailScreen />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </RecipeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
