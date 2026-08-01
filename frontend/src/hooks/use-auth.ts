/**
 * Authentication hook with login, register, logout, and Google OAuth
 */
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { post } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import type { LoginResponse, User } from "@/types";

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterCredentials {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
}

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setUser, setTokens, logout: storeLogout, user, isAuthenticated } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      post<LoginResponse>("/auth/login", credentials),
    onSuccess: (data) => {
      setUser(data.user);
      setTokens(data.access_token, data.refresh_token);
      toast.success(`Welcome back, ${data.user.first_name}!`);

      const isAdminRole = data.user.roles?.some((r) =>
        ["system_administrator", "general_manager", "sales_agent",
         "inventory_manager", "marketing_manager", "finance_officer"].includes(r.name)
      );
      router.push(isAdminRole ? "/admin/dashboard" : "/dashboard");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.error?.message ?? "Login failed";
      toast.error(message);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (credentials: RegisterCredentials) =>
      post<User>("/auth/register", credentials),
    onSuccess: () => {
      toast.success("Account created! Please verify your email.");
      router.push("/login");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.error?.message ?? "Registration failed";
      toast.error(message);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      storeLogout();
      queryClient.clear();
    },
    onSuccess: () => {
      router.push("/");
    },
  });

  const googleAuthMutation = useMutation({
    mutationFn: (token: string) =>
      post<LoginResponse>("/auth/google", { token }),
    onSuccess: (data) => {
      setUser(data.user);
      setTokens(data.access_token, data.refresh_token);
      toast.success(`Welcome, ${data.user.first_name}!`);
      router.push("/dashboard");
    },
    onError: () => {
      toast.error("Google authentication failed");
    },
  });

  return {
    user,
    isAuthenticated,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout: logoutMutation.mutate,
    googleAuth: googleAuthMutation.mutate,
    isLoginPending: loginMutation.isPending,
    isRegisterPending: registerMutation.isPending,
    isGooglePending: googleAuthMutation.isPending,
  };
}
