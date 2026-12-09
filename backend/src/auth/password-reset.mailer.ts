import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  PasswordResetHandler,
  type PasswordResetLink,
} from '@nestjs/authentication';
import { EmailService } from '../mail/email.service.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class PasswordResetMailer extends PasswordResetHandler {
  constructor(
    private readonly usersService: UsersService,
    private readonly emailService: EmailService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('passwordReset', this);
  }

  async findUser(email: string) {
    const user = await this.usersService.findWithPasswordHash(email);
    return (
      user && {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
      }
    );
  }

  async send(link: PasswordResetLink) {
    await this.emailService.sendPasswordResetEmail(link.email, link.url);
  }

  async updatePassword(userId: string, passwordHash: string) {
    await this.usersService.updatePasswordHash(userId, passwordHash);
  }
}
