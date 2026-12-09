import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type EmailTokenPurpose,
  type EmailTokenRecord,
  type EmailTokenStore,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { Prisma, type EmailToken } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthStore implements SessionStore, EmailTokenStore {
  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this, emailTokens: this });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const session = await this.prisma.session.findUnique({ where: { id } });
    return session ?? undefined;
  }

  async createSession({
    id,
    userId,
    createdAt,
    expiresAt,
    lastActiveAt,
  }: SessionRecord): Promise<void> {
    await this.prisma.session.create({
      data: { id, userId, createdAt, expiresAt, lastActiveAt },
    });
    await this.prisma.session.deleteMany({
      where: { expiresAt: { lte: createdAt } },
    });
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id, lastActiveAt: { lt: lastActiveAt } },
      data: { lastActiveAt },
    });
  }

  async deleteSession(id: string): Promise<boolean> {
    const { count } = await this.prisma.session.deleteMany({ where: { id } });
    return count > 0;
  }

  listUserSessions(userId: string): Promise<SessionRecord[]> {
    return this.prisma.session.findMany({ where: { userId } });
  }

  // this is for deleting all session for the user
  async deleteUserSessions(userId: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { userId } });
  }

  async saveEmailToken(record: EmailTokenRecord): Promise<void> {
    await this.prisma.emailToken.create({ data: record });
    await this.prisma.emailToken.deleteMany({
      where: { expiresAt: { lte: record.createdAt } },
    });
  }

  async consumeEmailToken(
    id: string,
    purpose: EmailTokenPurpose,
  ): Promise<EmailTokenRecord | undefined> {
    try {
      const token = await this.prisma.emailToken.delete({
        where: { id, purpose },
      });
      return toRecord(token);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return undefined;
      }
      throw error;
    }
  }

  async deleteUserEmailTokens(
    userId: string,
    purpose: EmailTokenPurpose,
  ): Promise<void> {
    await this.prisma.emailToken.deleteMany({ where: { userId, purpose } });
  }
}

function toRecord({
  purpose,
  fingerprint,
  ...token
}: EmailToken): EmailTokenRecord {
  return {
    ...token,
    purpose: purpose as EmailTokenPurpose,
    fingerprint: fingerprint ?? undefined,
  };
}
