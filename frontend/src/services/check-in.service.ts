import { api } from "@/lib/api";
import type { CheckInRegistration } from "@/types/check-in";

export async function getRegistration(id: string) {
  const { data } = await api.get<CheckInRegistration>(`/check-in/${id}`);
  return data;
}

export async function checkIn(id: string) {
  const { data } = await api.post<CheckInRegistration>(`/check-in/${id}`);
  return data;
}
