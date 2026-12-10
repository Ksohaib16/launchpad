import { Controller, Get, Param } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { EventsService } from './events.service.js';

// What visitors see without logging in: published events, by their
// organization's slug and their own.
@Controller('public/events')
export class PublicEventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Public()
  @Get(':organization/:slug')
  findOne(
    @Param('organization') organization: string,
    @Param('slug') slug: string,
  ) {
    return this.eventsService.findPublished(organization, slug);
  }
}
