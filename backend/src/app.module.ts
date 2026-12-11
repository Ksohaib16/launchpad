import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { StorageModule } from '@nestjs/storage';
import { ThrottlerModule } from '@nestjs/throttler';
import { z } from 'zod';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { AuthModule } from './auth/auth.module.js';
import { schemaIssuesError } from './common/validation-error.js';
import { EventsModule } from './events/events.module.js';
import { EmailModule } from './mail/email.module.js';
import { PagesModule } from './pages/pages.module.js';
import { RegistrationsModule } from './registrations/registrations.module.js';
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
        // Event times in emails are shown in this time zone.
        TIME_ZONE: z.string().default('Asia/Kolkata'),
        // Where uploaded images are kept. On Azure: /home/storage (survives redeploys).
        STORAGE_ROOT: z.string().default('storage/public'),
      }),
    }),
    // Used by ClientIpThrottlerGuard on the open routes: 10 requests a minute.
    ThrottlerModule.forRoot({ throttlers: [{ ttl: 60_000, limit: 10 }] }),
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
    RegistrationsModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useValue: new StandardSchemaValidationPipe({
        exceptionFactory: (issues) => schemaIssuesError(issues),
      }),
    },
  ],
})
export class AppModule {}
