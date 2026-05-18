import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useStore } from "../lib/store";

export function useAuth() {
  const { user, token, setUser, setToken, logout } = useStore();

  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: api.auth.me,
    enabled: !!token,
    retry: false,
  });

  useEffect(() => {
    if (data) setUser(data);
  }, [data, setUser]);

  const resolvedUser = user || data;

  return {
    user: resolvedUser,
    isLoading: !!token && isLoading,
    isAuthenticated: !!token && !!resolvedUser,
    login: async (email: string, password: string) => {
      const res = await api.auth.login(email, password);
      setToken(res.token);
      setUser(res.user);
      return res;
    },
    register: async (email: string, name: string, password: string) => {
      const res = await api.auth.register(email, name, password);
      setToken(res.token);
      setUser(res.user);
      return res;
    },
    logout: () => {
      logout();
      window.location.href = "/login";
    },
  };
}
