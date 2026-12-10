import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventStatus } from '../generated/prisma/enums.js';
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
    if (page.event.status === EventStatus.PUBLISHED) {
      throw new ConflictException(
        'Unpublish the event to change its current page',
      );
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

  // The current page of a published event is live, so it is locked.
  private async findEditable(userId: string, id: string) {
    const page = await this.findOwned(userId, id);
    const { status, currentPageId } = page.event;
    if (status === EventStatus.PUBLISHED && currentPageId === id) {
      throw new ConflictException(
        'This page is live. Unpublish the event to edit it',
      );
    }
    return page;
  }
}
