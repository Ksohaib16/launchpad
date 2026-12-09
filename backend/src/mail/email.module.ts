import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  FileTemplateEngine,
  LogMailTransport,
  MailModule,
  SmtpTransport,
} from '@nestjs/mail';
import { EmailService } from './email.service.js';

@Module({
  imports: [
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const smtpUrl = config.get<string>('SMTP_URL');
        return {
          transport: smtpUrl
            ? new SmtpTransport({ url: smtpUrl, pool: true })
            : new LogMailTransport(),
          templates: new FileTemplateEngine({
            dir: join(import.meta.dirname, 'templates'),
          }),
          from: config.getOrThrow<string>('MAIL_FROM'),
        };
      },
    }),
  ],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
