import { useState } from "react";
import type { ReactNode } from "react";

import * as authApi from "../api/auth";
import { clearTokens, getAccessToken, setTokens } from "../lib/tokenStorage";
import { AuthContext } from "./authContextDefinition";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => getAccessToken() !== null,
  );

  const login = async (username: string, password: string) => {
    const tokens = await authApi.login({ username, password });
    setTokens(tokens);
    setIsAuthenticated(true);
  };

  const register = async (username: string, password: string) => {
    const tokens = await authApi.register({ username, password });
    setTokens(tokens);
    setIsAuthenticated(true);
  };

  const logout = () => {
    clearTokens();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
