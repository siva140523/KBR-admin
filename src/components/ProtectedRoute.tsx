import React from 'react';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
}

export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
  const { currentUser, loading } = useAuth();
  
  // If still loading auth state, show nothing or a loading spinner
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }
  
  // If not authenticated, show fallback (login screen)
  if (!currentUser) {
    return <>{fallback}</>;
  }
  
  // If authenticated, show the protected content
  return <>{children}</>;
}
