// Nest tools.
import { Injectable, Logger } from '@nestjs/common';
// Library that sends emails.
import { createTransport } from 'nodemailer';

// Nest can give this service to other classes.
@Injectable()
// FEAT-01: sends the password reset email.
export class MailService {
  // Logger with the name of this class.
  private readonly logger = new Logger(MailService.name);

  // Send the reset link to one user.
  async sendPasswordReset(email: string, fullName: string, link: string) {
    // Mail server from .env.
    const host = process.env.SMTP_HOST;

    // No mail server configured.
    if (!host) {
      // In production this is a real error.
      if (process.env.NODE_ENV === 'production') {
        // Never print a reset link in production logs.
        throw new Error('SMTP_HOST is not configured');
      }

      // In development, print the link so we can test without email.
      this.logger.warn(`SMTP_HOST is not set. Password reset link: ${link}`);
      // Nothing to send.
      return;
    }

    // 587 is the standard port to send emails.
    const port = Number(process.env.SMTP_PORT || 587);
    // Login of the mail server, optional.
    const user = process.env.SMTP_USER;

    // Connection to the mail server.
    const transport = createTransport({
      // Server address.
      host,
      // Server port.
      port,
      // Port 465 uses TLS from the start, the others switch to TLS later.
      secure: port === 465,
      // Only log in when a user is configured.
      auth: user ? { user, pass: process.env.SMTP_PASSWORD } : undefined,
    });

    // Send the message.
    await transport.sendMail({
      // Sender address.
      from: process.env.MAIL_FROM || 'FanZone <no-reply@fanzone.local>',
      // Receiver.
      to: email,
      // Title of the email.
      subject: 'Reset your FanZone password',
      // Plain text body, one line per item.
      text: [
        // Greeting with the user's name.
        `Hello ${fullName},`,
        '',
        // Explain what the link does.
        'Open this link to choose a new password. It works once and expires in 30 minutes:',
        // The reset link.
        link,
        '',
        // Reassure someone who did not ask for it.
        'If you did not ask for this, you can ignore this email.',
      // Join the lines.
      ].join('\n'),
    });
  }
}
