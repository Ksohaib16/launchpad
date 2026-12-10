import { Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { CheckInService } from './check-in.service.js';

// The page a ticket's QR code opens, for the organizer at the door.
@Controller('check-in/:id')
export class CheckInController {
  constructor(private readonly checkInService: CheckInService) {}

  @Get()
  find(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.checkInService.find(userId, id);
  }

  @Post()
  checkIn(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.checkInService.checkIn(userId, id);
  }
}
