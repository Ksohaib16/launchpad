import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { StoredUpload } from '@nestjs/storage';
import { ImageUpload } from '../storage/image-upload.js';
import {
  eventFormSchema,
  eventSchema,
  eventStatusSchema,
  registrationSchema,
  type EventDto,
  type EventFormDto,
  type EventStatusDto,
  type RegistrationDto,
} from './events.schemas.js';
import { EventsService } from './events.service.js';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  create(
    @CurrentUser('id') userId: string,
    @Body({ schema: eventSchema }) body: EventDto,
  ) {
    return this.eventsService.create(userId, body);
  }

  @Get()
  findAll(@CurrentUser('id') userId: string) {
    return this.eventsService.findAll(userId);
  }

  @Get(':id')
  findOne(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.findOne(userId, id);
  }

  @Put(':id')
  update(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: eventSchema }) body: EventDto,
  ) {
    return this.eventsService.update(userId, id, body);
  }

  @Put(':id/form')
  updateForm(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: eventFormSchema }) body: EventFormDto,
  ) {
    return this.eventsService.updateForm(userId, id, body);
  }

  @Put(':id/status')
  updateStatus(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: eventStatusSchema }) body: EventStatusDto,
  ) {
    return this.eventsService.updateStatus(userId, id, body.status);
  }

  @Put(':id/registration')
  setRegistration(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: registrationSchema }) body: RegistrationDto,
  ) {
    return this.eventsService.setRegistrationClosed(userId, id, body.closed);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.cancel(userId, id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.remove(userId, id);
  }

  @Put(':id/banner')
  @UseInterceptors(ImageUpload('banner'))
  uploadBanner(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: StoredUpload | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Attach the image as the "banner" field');
    }
    return this.eventsService.replaceImage(userId, id, 'bannerKey', file.key);
  }

  @Put(':id/logo')
  @UseInterceptors(ImageUpload('logo'))
  uploadLogo(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: StoredUpload | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Attach the image as the "logo" field');
    }
    return this.eventsService.replaceImage(userId, id, 'logoKey', file.key);
  }

  @Post(':id/gallery')
  @UseInterceptors(ImageUpload('image'))
  addGalleryImage(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: StoredUpload | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Attach the image as the "image" field');
    }
    return this.eventsService.addGalleryImage(userId, id, file.key);
  }

  @Delete(':id/gallery/:key')
  removeGalleryImage(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('key') key: string,
  ) {
    return this.eventsService.removeGalleryImage(userId, id, key);
  }
}
