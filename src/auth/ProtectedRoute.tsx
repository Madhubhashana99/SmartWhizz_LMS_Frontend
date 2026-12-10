import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  portal?: 'staff' | 'student' | 'parent';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles, portal }) => {
  const { user, loading, portals } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          <p className="text-sm font-medium text-slate-500">Loading ClassNest...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (portal && !portals.includes(portal)) {
    // If user has other portals, redirect to portal chooser
    if (portals.length > 1) {
      return <Navigate to="/portals" replace />;
    } else if (portals.length === 1) {
      return <Navigate to={`/${portals[0]}`} replace />;
    }
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = user.roles.some((r) => allowedRoles.includes(r));
    if (!hasRole) {
      return <Navigate to="/login" replace />;
    }
  }

  return <>{children}</>;
};

