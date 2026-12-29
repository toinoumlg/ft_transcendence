import { useCallback, useEffect, useState, type ReactNode } from "react";
import * as authApi from "../api/authApi";
import type {
  LoginPayload,
  OAuthProvider,
  RegisterPayload,
  User,
} from "@ft_transcendence/shared";
import { AuthContext } from "./authContext";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await authApi.getCurrentUser();
      setUser(currentUser);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    authApi
      .getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const authenticatedUser = await authApi.login(payload);
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const createdUser = await authApi.register(payload);
    setUser(createdUser);
    return createdUser;
  }, []);

  const loginWithOAuth = useCallback(async (provider: OAuthProvider) => {
    if (authApi.IS_MOCK_AUTH) {
      const oauthUser = await authApi.mockOAuthLogin(provider);
      setUser(oauthUser);
      return;
    }
    window.location.assign(authApi.getOAuthUrl(provider));
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        loginWithOAuth,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
