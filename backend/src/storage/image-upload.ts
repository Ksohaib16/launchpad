import { FileInterceptor } from '@nestjs/platform-express';
import { uploadToDisk } from '@nestjs/storage';

export function ImageUpload(field: string) {
  return FileInterceptor(field, {
    storage: uploadToDisk({
      contentTypes: ['image/jpeg', 'image/png', 'image/webp'],
      cacheControl: 'public, max-age=31536000, immutable',
    }),
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  });
}
