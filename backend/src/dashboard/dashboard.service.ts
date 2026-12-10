import { Injectable } from '@nestjs/common';
import { EventStatus } from '../generated/prisma/enums.js';
import { EventsService, eventInclude } from '../events/events.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

// How many events and registrations each list shows.
const LIST_SIZE = 5;

// Ended means endsAt has passed, the same rule as hasEnded.
function whenFilters(userId: string) {
  const now = new Date();
  return {
    upcoming: { userId, endsAt: { gt: now } },
    past: { userId, endsAt: { lte: now } },
  };
}

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
  ) {}

  async summary(userId: string) {
    const [totals, lists] = await Promise.all([
      this.totals(userId),
      this.lists(userId),
    ]);
    return { totals, ...lists };
  }

  private async totals(userId: string) {
    const { upcoming, past } = whenFilters(userId);
    const [upcomingCount, pastCount, active, registrations] = await Promise.all(
      [
        this.prisma.event.count({ where: upcoming }),
        this.prisma.event.count({ where: past }),
        // Active: published and not ended yet.
        this.prisma.event.count({
          where: { ...upcoming, status: EventStatus.PUBLISHED },
        }),
        this.prisma.registration.count({ where: { event: { userId } } }),
      ],
    );
    return {
      events: upcomingCount + pastCount,
      upcoming: upcomingCount,
      past: pastCount,
      active,
      registrations,
    };
  }

  private async lists(userId: string) {
    const { upcoming, past } = whenFilters(userId);
    const [upcomingEvents, pastEvents, recentRegistrations] = await Promise.all(
      [
        this.prisma.event.findMany({
          where: upcoming,
          orderBy: { startsAt: 'asc' },
          take: LIST_SIZE,
          include: eventInclude,
        }),
        this.prisma.event.findMany({
          where: past,
          orderBy: { startsAt: 'desc' },
          take: LIST_SIZE,
          include: eventInclude,
        }),
        this.prisma.registration.findMany({
          where: { event: { userId } },
          orderBy: { createdAt: 'desc' },
          take: LIST_SIZE,
          select: {
            id: true,
            name: true,
            createdAt: true,
            ticket: { select: { name: true } },
            event: { select: { id: true, name: true } },
          },
        }),
      ],
    );
    return {
      upcoming: upcomingEvents.map((event) => this.events.toResponse(event)),
      past: pastEvents.map((event) => this.events.toResponse(event)),
      recentRegistrations,
    };
  }
}
