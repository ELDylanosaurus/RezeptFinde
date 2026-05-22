import { type ComponentType, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../app/context/AuthContext';

export function withAuth<P extends object>(WrappedComponent: ComponentType<P>) {
  function AuthGuard(props: P) {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
      if (!isAuthenticated) navigate('/', { replace: true });
    }, [isAuthenticated, navigate]);

    if (!isAuthenticated) return null;

    return <WrappedComponent {...props} />;
  }

  AuthGuard.displayName = `withAuth(${WrappedComponent.displayName ?? WrappedComponent.name})`;
  return AuthGuard;
}
