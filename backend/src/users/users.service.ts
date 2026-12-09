import { Injectable } from '@nestjs/common';
import { StorageDisk } from '@nestjs/storage';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { PublicUser, UserResponse } from './user.types.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly disk: StorageDisk,
  ) {}

  create(data: Prisma.UserCreateInput) {
    return this.prisma.user.create({ data });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findWithPasswordHash(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      omit: { passwordHash: false },
    });
  }

  async updatePasswordHash(id: string, passwordHash: string) {
    await this.prisma.user.update({ where: { id }, data: { passwordHash } });
  }

  async replaceLogo(id: string, logoKey: string) {
    const previous = await this.prisma.user.findUniqueOrThrow({
      where: { id },
      select: { logoKey: true },
    });
    const user = await this.prisma.user.update({
      where: { id },
      data: { logoKey },
    });
    if (previous.logoKey) {
      await this.disk.delete(previous.logoKey);
    }
    return this.toResponse(user);
  }

  toResponse({ logoKey, ...user }: PublicUser): UserResponse {
    return { ...user, logoUrl: logoKey ? this.disk.url(logoKey) : null };
  }
}
