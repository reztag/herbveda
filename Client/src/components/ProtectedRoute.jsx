import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthState } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, isGuest, loading } = useAuthState();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--canvas)] px-6 text-center">
        <div className="botanical-shell max-w-md p-8">
          <p className="botanical-chip mx-auto w-fit">Checking your credentials</p>
          <h2 className="botanical-title mt-5 text-3xl text-[var(--leaf-deep)]">Opening the garden gate</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            HerbVeda is confirming your session before loading the library.
          </p>
        </div>
      </div>
    );
  }

  if (!user && !isGuest) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default ProtectedRoute;
