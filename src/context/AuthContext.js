import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/api";
import { normalizeRole } from "../utils/roles";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("currentUser"));
      return stored ? { ...stored, role: normalizeRole(stored.role) } : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((response) => {
        const current = response.data.data.user;
        const normalized = { ...current, role: normalizeRole(current.role) };
        setUser(normalized);
        localStorage.setItem("currentUser", JSON.stringify(normalized));
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
      })
      .finally(() => setLoading(false));
  }, []);

  const login = (payload) => {
    const normalized = {
      ...payload.user,
      role: normalizeRole(payload.user.role),
    };
    localStorage.setItem("token", payload.token);
    localStorage.setItem("currentUser", JSON.stringify(normalized));
    setUser(normalized);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    setUser(null);
  };

  const updateUser = (updated) => {
    const normalized = { ...updated, role: normalizeRole(updated.role) };
    localStorage.setItem("currentUser", JSON.stringify(normalized));
    setUser(normalized);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
