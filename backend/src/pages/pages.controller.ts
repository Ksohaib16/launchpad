import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  createPageSchema,
  pageSchema,
  type CreatePageDto,
  type PageDto,
} from './pages.schemas.js';
import { PagesService } from './pages.service.js';

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get()
  findAll(@CurrentUser('id') userId: string) {
    return this.pagesService.findAll(userId);
  }

  @Post()
  create(
    @CurrentUser('id') userId: string,
    @Body({ schema: createPageSchema }) body: CreatePageDto,
  ) {
    return this.pagesService.create(userId, body);
  }

  @Put(':id')
  update(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: pageSchema }) body: PageDto,
  ) {
    return this.pagesService.update(userId, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.pagesService.remove(userId, id);
  }

  @Put(':id/current')
  @HttpCode(204)
  makeCurrent(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.pagesService.makeCurrent(userId, id);
  }
}
