import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/api";
import { normalizeRole } from "../utils/roles";

const AuthContext = createContext(null);

const combineAccountAndProfile = (account, profile) => ({
  ...account,
  email: profile.user.email,
  role: normalizeRole(profile.user.role),
  name: profile.fullName,
  fullName: profile.fullName,
  phone: profile.phone || "",
  department: profile.department || "",
  image: profile.avatar || "",
  avatar: profile.avatar || "",
});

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
    Promise.all([api.get("/auth/me"), api.get("/profile/me")])
      .then(([accountResponse, profileResponse]) => {
        const account = accountResponse.data.data.user;
        const profile = profileResponse.data.data.profile;
        const current = combineAccountAndProfile(account, profile);
        setUser(current);
        localStorage.setItem("currentUser", JSON.stringify(current));
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (payload) => {
    localStorage.setItem("token", payload.token);
    try {
      const response = await api.get("/profile/me");
      const normalized = combineAccountAndProfile(
        payload.user,
        response.data.data.profile
      );
      localStorage.setItem("currentUser", JSON.stringify(normalized));
      setUser(normalized);
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("currentUser");
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    setUser(null);
  };

  const updateUser = (profile) => {
    const normalized = combineAccountAndProfile(user, profile);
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
