import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  participantsQuerySchema,
  type ParticipantsQuery,
} from './participants.schemas.js';
import { ParticipantsService } from './participants.service.js';

@Controller('events/:id')
export class ParticipantsController {
  constructor(private readonly participantsService: ParticipantsService) {}

  @Get('participants')
  findAll(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query({ schema: participantsQuerySchema }) query: ParticipantsQuery,
  ) {
    return this.participantsService.findAll(userId, id, query);
  }

  @Get('participants/export')
  async exportCsv(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query({ schema: participantsQuerySchema }) query: ParticipantsQuery,
  ) {
    const { filename, csv } = await this.participantsService.exportCsv(
      userId,
      id,
      query,
    );
    return new StreamableFile(Buffer.from(csv), {
      type: 'text/csv; charset=utf-8',
      disposition: `attachment; filename="${filename}"`,
    });
  }

  @Get('registrations-per-day')
  perDay(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.participantsService.perDay(userId, id);
  }
}
