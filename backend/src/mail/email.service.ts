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

  async sendRegistrationConfirmation(
    to: string,
    details: RegistrationEmailDetails,
  ) {
    await this.mailer.send({
      to,
      subject: `You're registered for ${details.eventName}`,
      template: 'registration-confirmed',
      context: details,
    });
  }
}

export interface RegistrationEmailDetails {
  name: string;
  eventName: string;
  code: string;
  ticket: string;
  when: string;
  place: string;
  eventUrl: string;
}
