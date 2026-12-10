import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { FormField } from '../events/events.schemas.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { participantsCsv } from './participants.csv.js';
import type { ParticipantsQuery } from './participants.schemas.js';

// "yes" = has a check-in time, "no" = none, nothing = no filter.
function checkedInWhere(checkedIn: ParticipantsQuery['checkedIn']) {
  if (checkedIn === 'yes') {
    return { not: null };
  }
  if (checkedIn === 'no') {
    return null;
  }
  return undefined;
}

function participantsWhere(
  eventId: string,
  { search, ticketId, from, to, checkedIn }: ParticipantsQuery,
): Prisma.RegistrationWhereInput {
  const contains = { contains: search, mode: 'insensitive' } as const;
  return {
    eventId,
    ticketId,
    createdAt: { gte: from, lt: to },
    checkedInAt: checkedInWhere(checkedIn),
    OR: search
      ? [{ name: contains }, { email: contains }, { phone: contains }]
      : undefined,
  };
}

@Injectable()
export class ParticipantsService {
  private readonly timeZone: string;
  private readonly dateFormat: Intl.DateTimeFormat;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.timeZone = config.getOrThrow<string>('TIME_ZONE');
    this.dateFormat = new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: this.timeZone,
    });
  }

  async findAll(userId: string, eventId: string, query: ParticipantsQuery) {
    await this.findEvent(userId, eventId);
    return this.find(eventId, query);
  }

  async exportCsv(userId: string, eventId: string, query: ParticipantsQuery) {
    const event = await this.findEvent(userId, eventId);
    const rows = await this.find(eventId, query);
    return {
      filename: `${event.slug}-participants.csv`,
      csv: participantsCsv(event.formFields as FormField[], rows, (date) =>
        this.dateFormat.format(date),
      ),
    };
  }

  // For the chart. Days follow TIME_ZONE.
  async perDay(userId: string, eventId: string) {
    await this.findEvent(userId, eventId);
    return this.prisma.$queryRaw<{ day: string; count: number }[]>`
      SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${this.timeZone}, 'YYYY-MM-DD') AS day,
             count(*)::int AS count
      FROM "Registration"
      WHERE "eventId" = ${eventId}::uuid
      GROUP BY day
      ORDER BY day`;
  }

  // Only what's needed; another organization's event is a 404.
  private async findEvent(userId: string, eventId: string) {
    const event = await this.prisma.event.findFirst({
      where: { id: eventId, userId },
      select: { slug: true, formFields: true },
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return event;
  }

  private find(eventId: string, query: ParticipantsQuery) {
    return this.prisma.registration.findMany({
      where: participantsWhere(eventId, query),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        code: true,
        name: true,
        email: true,
        phone: true,
        answers: true,
        questions: true,
        createdAt: true,
        checkedInAt: true,
        ticket: { select: { name: true } },
      },
    });
  }
}
