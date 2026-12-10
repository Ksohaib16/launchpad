import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { checkInBlocker } from '../events/event-state.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CheckInService {
  constructor(private readonly prisma: PrismaService) {}

  // Only registrations for the organizer's own events; others are a 404.
  async find(userId: string, id: string) {
    const registration = await this.prisma.registration.findFirst({
      where: { id, event: { userId } },
      select: {
        id: true,
        code: true,
        name: true,
        checkedInAt: true,
        ticket: { select: { name: true } },
        event: { select: { id: true, name: true, status: true } },
      },
    });
    if (!registration) {
      throw new NotFoundException('Ticket not found');
    }
    return {
      ...registration,
      checkInBlocker: checkInBlocker(registration.event.status),
    };
  }

  // Scanning twice keeps the first time. The update only counts when this
  // scan is the one that checked them in, so two phones can't both win.
  async checkIn(userId: string, id: string) {
    const registration = await this.find(userId, id);
    if (registration.checkInBlocker) {
      throw new ConflictException(registration.checkInBlocker);
    }
    const now = new Date();
    const { count } = await this.prisma.registration.updateMany({
      where: { id, checkedInAt: null },
      data: { checkedInAt: now },
    });
    if (count === 1) {
      return { ...registration, checkedInAt: now, justCheckedIn: true };
    }
    const latest = await this.find(userId, id);
    return { ...latest, justCheckedIn: false };
  }
}
