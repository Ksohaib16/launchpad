import type { User } from '../generated/prisma/client.js';

export type PublicUser = Omit<User, 'passwordHash'>;

export type UserResponse = Omit<PublicUser, 'logoKey'> & {
  logoUrl: string | null;
};
