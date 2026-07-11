import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import * as authApi from "../api/auth";
import { clearTokens, getAccessToken, setTokens } from "../lib/tokenStorage";
import { AuthContext } from "./authContextDefinition";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => getAccessToken() !== null,
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(isAuthenticated);

  useEffect(() => {
    // Whether the logged-in user is an admin isn't in the JWT payload,
    // so it has to be fetched separately - on mount (page refresh with
    // an existing token) and whenever isAuthenticated flips (login/
    // logout). There's no render-time value to derive this from
    // instead of an effect, since it depends on an async request.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!isAuthenticated) {
      setIsAdmin(false);
      setIsAdminLoading(false);
      return;
    }

    setIsAdminLoading(true);
    /* eslint-enable react-hooks/set-state-in-effect */

    let cancelled = false;

    authApi
      .getMe()
      .then((me) => {
        if (!cancelled) setIsAdmin(me.is_staff);
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      })
      .finally(() => {
        if (!cancelled) setIsAdminLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const login = async (username: string, password: string) => {
    const tokens = await authApi.login({ username, password });
    setTokens(tokens);
    setIsAuthenticated(true);
  };

  const register = async (username: string, password: string) => {
    // No tokens to store - the account is inactive until an admin
    // approves it, so registering doesn't log the user in.
    await authApi.register({ username, password });
  };

  const logout = () => {
    clearTokens();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, isAdmin, isAdminLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
