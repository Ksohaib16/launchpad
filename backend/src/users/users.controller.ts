import {
  BadRequestException,
  Controller,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import { uploadToDisk, type StoredUpload } from '@nestjs/storage';
import {
  IMAGE_CACHE_CONTROL,
  IMAGE_TYPES,
  MAX_IMAGE_SIZE,
} from '../storage/image-rules.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Put('me/logo')
  @UseInterceptors(
    FileInterceptor('logo', {
      storage: uploadToDisk({
        contentTypes: IMAGE_TYPES,
        cacheControl: IMAGE_CACHE_CONTROL,
      }),
      limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
    }),
  )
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
