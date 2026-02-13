import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";

export interface User {
  id: number;
  email: string;
  name: string;
  role?: "admin" | "user";
  avatar?: string;
  createdAt?: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const meQuery = trpc.auth.me.useQuery();
  const logoutMutation = trpc.auth.logout.useMutation();

  useEffect(() => {
    if (meQuery.isLoading) {
      setIsLoading(true);
    } else if (meQuery.data) {
      setUser(meQuery.data as User);
      setIsAuthenticated(true);
      setIsLoading(false);
    } else {
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  }, [meQuery.data, meQuery.isLoading]);

  const logout = async () => {
    try {
      await logoutMutation.mutateAsync();
      setUser(null);
      setIsAuthenticated(false);
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    logout,
  };
}

export function getLoginUrl(returnPath?: string): string {
  const origin = window.location.origin;
  const state = btoa(JSON.stringify({ origin, returnPath: returnPath || "/" }));
  const oauthUrl = process.env.VITE_OAUTH_PORTAL_URL || "https://oauth.manus.im";
  const appId = process.env.VITE_APP_ID || "";
  return `${oauthUrl}/authorize?client_id=${appId}&redirect_uri=${origin}/api/oauth/callback&state=${state}&response_type=code`;
}
