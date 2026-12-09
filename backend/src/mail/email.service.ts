import { Injectable } from '@nestjs/common';
import { Mailer } from '@nestjs/mail';

@Injectable()
export class EmailService {
  constructor(private readonly mailer: Mailer) {}

  async sendPasswordResetEmail(to: string, resetUrl: string) {
    await this.mailer.send({
      to,
      subject: 'Reset your LaunchPad password',
      template: 'password-reset',
      context: { url: resetUrl },
    });
  }
}
