export interface User {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone: string;
  logoUrl: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}
