import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { normalizeRole } from "../utils/roles";

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="empty-state">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (
    roles &&
    !roles.map(normalizeRole).includes(normalizeRole(user.role))
  ) {
    return <Navigate to="/courses" replace />;
  }
  return children;
}

export default ProtectedRoute;
