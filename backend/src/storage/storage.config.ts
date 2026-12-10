import { ConfigService } from '@nestjs/config';
import { LocalDisk, type StorageModuleOptions } from '@nestjs/storage';

export function createStorageOptions(
  config: ConfigService,
): StorageModuleOptions {
  const appUrl = config.getOrThrow<string>('APP_URL');
  return {
    default: 'public',
    disks: {
      public: new LocalDisk({
        root: config.getOrThrow<string>('STORAGE_ROOT'),
        publicUrl: `${appUrl}/api/files`,
      }),
    },
  };
}
