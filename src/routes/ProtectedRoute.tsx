import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth, getRoleDashboardPath } from "@/context/AuthContext";
import type { UserRole } from "@/types";
import { LoadingState } from "@/components/EmptyState";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingState />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleDashboardPath(user.role)} replace />;
  }

  return <>{children}</>;
}
