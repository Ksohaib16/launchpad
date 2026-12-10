import { Body, Controller, Param, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { registerSchema, type RegisterDto } from './registrations.schemas.js';
import { RegistrationsService } from './registrations.service.js';

// Visitors register for a published event without logging in.
@Controller('public/events/:organization/:slug/registrations')
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Public()
  @Post()
  register(
    @Param('organization') organization: string,
    @Param('slug') slug: string,
    @Body({ schema: registerSchema }) body: RegisterDto,
  ) {
    return this.registrationsService.register(organization, slug, body);
  }
}
