import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Mailer } from '@nestjs/mail';

export interface RegistrationEmailDetails {
  name: string;
  eventName: string;
  code: string;
  ticket: string;
  startsAt: Date;
  place: string;
  eventUrl: string;
}

export interface CancellationEmailDetails {
  name: string;
  eventName: string;
  code: string;
  startsAt: Date;
  organizerName: string;
  contactEmail: string;
}

@Injectable()
export class EmailService {
  // Email times use TIME_ZONE.
  private readonly dateFormat: Intl.DateTimeFormat;

  constructor(
    private readonly mailer: Mailer,
    config: ConfigService,
  ) {
    this.dateFormat = new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: config.getOrThrow<string>('TIME_ZONE'),
    });
  }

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
    { startsAt, ...details }: RegistrationEmailDetails,
  ) {
    await this.mailer.send({
      to,
      subject: `You're registered for ${details.eventName}`,
      template: 'registration-confirmed',
      context: { ...details, when: this.dateFormat.format(startsAt) },
    });
  }

  async sendEventCancelled(
    to: string,
    { startsAt, ...details }: CancellationEmailDetails,
  ) {
    await this.mailer.send({
      to,
      subject: `${details.eventName} has been cancelled`,
      template: 'event-cancelled',
      context: { ...details, when: this.dateFormat.format(startsAt) },
    });
  }
}
