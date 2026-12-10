"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { afterLoginPath } from "@/lib/login-redirect";
import type { SignUpInput } from "@/schemas/auth.schema";
import * as authService from "@/services/auth.service";

const meKey = ["me"];

export function useMe() {
  return useQuery({ queryKey: meKey, queryFn: authService.getMe });
}

export function useSignUp() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async ({ logo, ...input }: SignUpInput) => {
      const user = await authService.signUp(input);
      if (!logo) {
        return user;
      }
      return authService.uploadLogo(logo).catch(() => user);
    },
    onSuccess: (user) => {
      queryClient.setQueryData(meKey, user);
      router.push("/dashboard");
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const next = useSearchParams().get("next");

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (user) => {
      queryClient.setQueryData(meKey, user);
      router.push(afterLoginPath(next));
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: authService.requestPasswordReset });
}

export function useResetPassword() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authService.resetPassword,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: meKey });
      router.push("/dashboard");
    },
  });
}
