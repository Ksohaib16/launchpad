import { api } from "@/lib/api";
import type {
  ForgotPasswordInput,
  ResetPasswordInput,
  LoginInput,
  SignUpInput,
} from "@/schemas/auth.schema";
import type { User } from "@/types/user";

export async function signUp(input: Omit<SignUpInput, "logo">) {
  const { data } = await api.post<User>("/auth/signup", input);
  return data;
}

export async function login(input: LoginInput) {
  const { data } = await api.post<User>("/auth/login", input);
  return data;
}

export async function logout() {
  await api.post("/auth/logout");
}

export async function getMe() {
  const { data } = await api.get<User>("/auth/me");
  return data;
}

export async function requestPasswordReset(input: ForgotPasswordInput) {
  await api.post("/auth/password/forgot", input);
}

export async function resetPassword(
  input: ResetPasswordInput & { token: string },
) {
  await api.post("/auth/password/reset", input);
}

export async function uploadLogo(logo: File) {
  const { data } = await api.putForm<User>("/users/me/logo", { logo });
  return data;
}
