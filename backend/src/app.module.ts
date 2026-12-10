import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { StorageModule } from '@nestjs/storage';
import { z } from 'zod';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { validationError } from './common/validation-error.js';
import { EventsModule } from './events/events.module.js';
import { EmailModule } from './mail/email.module.js';
import { PagesModule } from './pages/pages.module.js';
import { FilesModule } from './storage/files.module.js';
import { createStorageOptions } from './storage/storage.config.js';
import { TicketsModule } from './tickets/tickets.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: z.object({
        PORT: z.coerce.number().default(4000),
        DATABASE_URL: z.url(),
        APP_URL: z.url(),
        SMTP_URL: z.url().optional(),
        MAIL_FROM: z.string().default('LaunchPad <no-reply@launchpad.test>'),
      }),
    }),
    EmailModule,
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        session: {
          absoluteTtl: '14d',
          idleTtl: '3d',
        },
        passwordReset: {
          url: `${config.getOrThrow<string>('APP_URL')}/reset-password`,
        },
      }),
    }),
    StorageModule.forRootAsync({
      inject: [ConfigService],
      useFactory: createStorageOptions,
    }),
    UsersModule,
    AuthModule,
    FilesModule,
    EventsModule,
    PagesModule,
    TicketsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useValue: new StandardSchemaValidationPipe({
        exceptionFactory: (issues) =>
          validationError(
            issues.map((issue) => ({
              path: issue.path
                ?.map((segment) =>
                  typeof segment === 'object' ? segment.key : segment,
                )
                .join('.'),
              message: issue.message,
            })),
          ),
      }),
    },
  ],
})
export class AppModule {}
