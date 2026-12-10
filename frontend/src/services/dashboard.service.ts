import { api } from "@/lib/api";
import type { Dashboard } from "@/types/dashboard";

export async function getDashboard() {
  const { data } = await api.get<Dashboard>("/dashboard");
  return data;
}
