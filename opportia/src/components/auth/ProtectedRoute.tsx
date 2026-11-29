import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/auth';

export function ProtectedRoute({
  children,
  allowedRoles,
  requireOnboarding = false,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requireOnboarding?: boolean;
}) {
  const { user, profile, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="d-flex min-vh-100 align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 small op-text-secondary">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Admin can open everything; otherwise enforce allowedRoles
  if (allowedRoles && role !== 'admin' && !allowedRoles.includes(role)) {
    if (role === 'employer') return <Navigate to="/employer" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  if (
    requireOnboarding &&
    role === 'student' &&
    profile &&
    !profile.onboarding_completed &&
    location.pathname !== '/profile/setup' &&
    location.pathname !== '/onboarding'
  ) {
    return <Navigate to="/profile/setup" replace />;
  }

  return <>{children}</>;
}
