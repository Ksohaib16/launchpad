import { Body, Controller, Param, ParseUUIDPipe, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ticketsSchema, type TicketsDto } from './tickets.schemas.js';
import { TicketsService } from './tickets.service.js';

@Controller('events/:id/tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Put()
  save(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: ticketsSchema }) body: TicketsDto,
  ) {
    return this.ticketsService.save(userId, id, body);
  }
}
