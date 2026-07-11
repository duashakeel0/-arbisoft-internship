import { createContext } from "react";

export interface AuthContextValue {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAdminLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
