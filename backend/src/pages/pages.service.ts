import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { lockedReason } from '../events/event-state.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreatePageDto, PageDto } from './pages.schemas.js';

@Injectable()
export class PagesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.landingPage.findMany({
      where: { event: { userId } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async create(userId: string, { eventId, ...data }: CreatePageDto) {
    const event = await this.prisma.event.findFirst({
      where: { id: eventId, userId },
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    const page = await this.prisma.landingPage.create({
      data: { ...data, eventId },
    });
    // An event's first page becomes its current page.
    if (!event.currentPageId) {
      await this.prisma.event.update({
        where: { id: eventId },
        data: { currentPageId: page.id },
      });
    }
    return page;
  }

  async update(userId: string, id: string, data: PageDto) {
    await this.findEditable(userId, id);
    return this.prisma.landingPage.update({ where: { id }, data });
  }

  async remove(userId: string, id: string) {
    await this.findEditable(userId, id);
    await this.prisma.landingPage.delete({ where: { id } });
  }

  async makeCurrent(userId: string, id: string) {
    const page = await this.findOwned(userId, id);
    const locked = lockedReason(page.event.status);
    if (locked) {
      throw new ConflictException(locked);
    }
    await this.prisma.event.update({
      where: { id: page.eventId },
      data: { currentPageId: id },
    });
  }

  private async findOwned(userId: string, id: string) {
    const page = await this.prisma.landingPage.findFirst({
      where: { id, event: { userId } },
      include: { event: true },
    });
    if (!page) {
      throw new NotFoundException('Page not found');
    }
    return page;
  }

  // A live page can't be edited.
  private async findEditable(userId: string, id: string) {
    const page = await this.findOwned(userId, id);
    const locked = lockedReason(page.event.status);
    if (locked && page.event.currentPageId === id) {
      throw new ConflictException(locked);
    }
    return page;
  }
}
