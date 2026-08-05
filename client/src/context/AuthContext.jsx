import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const extractErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check for an existing session

  // On first load, if a token is saved, validate it against /auth/profile
  useEffect(() => {
    const token = localStorage.getItem("cityfix-token");

    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/profile")
      .then((res) => setUser(res.data.user))
      .catch(() => {
        // token missing/expired/invalid — clear it silently
        localStorage.removeItem("cityfix-token");
      })
      .finally(() => setLoading(false));
  }, []);

  const register = async ({ name, email, password }) => {
    try {
      const res = await api.post("/auth/register", { name, email, password });
      localStorage.setItem("cityfix-token", res.data.token);
      setUser(res.data.user);
      return { success: true };
    } catch (error) {
      return { success: false, message: extractErrorMessage(error, "Registration failed") };
    }
  };

  const login = async ({ email, password }) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("cityfix-token", res.data.token);
      setUser(res.data.user);
      return { success: true };
    } catch (error) {
      return { success: false, message: extractErrorMessage(error, "Login failed") };
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // even if the network call fails, we still clear the local session
    } finally {
      localStorage.removeItem("cityfix-token");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
};
