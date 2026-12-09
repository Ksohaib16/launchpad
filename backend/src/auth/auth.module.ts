import { Module } from '@nestjs/common';
import { EmailModule } from '../mail/email.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthStore } from './auth.store.js';
import { PasswordResetMailer } from './password-reset.mailer.js';
import { SessionAuth } from './session-auth.provider.js';

@Module({
  imports: [PrismaModule, UsersModule, EmailModule],
  controllers: [AuthController],
  providers: [SessionAuth, AuthService, AuthStore, PasswordResetMailer],
})
export class AuthModule {}
