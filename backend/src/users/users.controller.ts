import {
  BadRequestException,
  Controller,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { StoredUpload } from '@nestjs/storage';
import { ImageUpload } from '../storage/image-upload.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Put('me/logo')
  @UseInterceptors(ImageUpload('logo'))
  uploadLogo(
    @CurrentUser('id') userId: string,
    @UploadedFile() file: StoredUpload | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Attach the image as the "logo" field');
    }
    return this.usersService.replaceLogo(userId, file.key);
  }
}
