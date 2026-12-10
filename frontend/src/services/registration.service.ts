import { api } from "@/lib/api";
import { publicEventApiPath } from "@/lib/public-events";
import type { Registration, RegistrationInput } from "@/types/form";

export async function register(
  organization: string,
  slug: string,
  input: RegistrationInput,
) {
  const { data } = await api.post<Registration>(
    `${publicEventApiPath(organization, slug)}/registrations`,
    input,
  );
  return data;
}
