import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module.js';
import { EmailModule } from '../mail/email.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ParticipantsController } from './participants.controller.js';
import { ParticipantsService } from './participants.service.js';
import { RegistrationsController } from './registrations.controller.js';
import { RegistrationsService } from './registrations.service.js';

@Module({
  imports: [PrismaModule, EventsModule, EmailModule],
  controllers: [RegistrationsController, ParticipantsController],
  providers: [RegistrationsService, ParticipantsService],
})
export class RegistrationsModule {}
