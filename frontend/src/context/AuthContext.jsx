import { createContext, useContext, useState } from "react";
import { setAuthToken, TOKEN_KEY, USER_KEY } from "../services/api";

export const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {

  const [user, setUser] = useState(readStoredUser);

  const login = (data) => {
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setAuthToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem(USER_KEY);
    setAuthToken(null);
    setUser(null);
  };

  const isAuthenticated = Boolean(
    user && localStorage.getItem(TOKEN_KEY)
  );

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
