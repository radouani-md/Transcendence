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

    // Send the message.
    await this.createMailTransport(host).sendMail({ // 2FA: send with the shared mail connection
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

  async sendTwoFactorCode(email: string, fullName: string, code: string) { // 2FA: send the 2FA code to one user
    const host = process.env.SMTP_HOST; // 2FA: mail server from the env file

    if (!host) { // 2FA: no mail server configured
      if (process.env.NODE_ENV === 'production') { // 2FA: in production this is an error
        throw new Error('SMTP_HOST is not configured'); // 2FA: never print a code in production logs
      } // 2FA: end of this block

      this.logger.warn(`SMTP_HOST is not set. Two-factor code: ${code}`); // 2FA: in development, print the code to test without email
      return; // 2FA: nothing to send
    } // 2FA: end of this block

    await this.createMailTransport(host).sendMail({ // 2FA: send with the shared mail connection
      from: process.env.MAIL_FROM || 'FanZone <no-reply@fanzone.local>', // 2FA: sender address
      to: email, // 2FA: receiver
      subject: 'Your FanZone verification code', // 2FA: title of the email
      text: [ // 2FA: body of the email
        `Hello ${fullName},`, // 2FA: greeting with the name
        '', // 2FA: empty line
        `Your verification code is: ${code}`, // 2FA: the 6-digit code
        '', // 2FA: empty line
        'It works once and expires in 10 minutes. Never share it with anyone.', // 2FA: safety information
        '', // 2FA: empty line
        'If you did not ask for this code, change your FanZone password.', // 2FA: help if someone else has the password
      ].join('\n'), // 2FA: join the lines
    }); // 2FA: end of this block
  } // 2FA: end of this block

  private createMailTransport(host: string) { // 2FA: one mail connection used by both emails
    // 2FA: 587 is the standard port to send emails.
    const port = Number(process.env.SMTP_PORT || 587); // 2FA: port, 587 by default
    // 2FA: Login of the mail server, optional.
    const user = process.env.SMTP_USER; // 2FA: user of the mail server

    // 2FA: Connection to the mail server.
    return createTransport({ // 2FA: create the connection
      connectionTimeout: 10_000, // 2FA: give up after 10 seconds without connection
      greetingTimeout: 10_000, // 2FA: give up after 10 seconds without greeting
      socketTimeout: 15_000, // 2FA: give up after 15 seconds of silence
      // 2FA: Server address.
      host, // 2FA: server address
      // 2FA: Server port.
      port, // 2FA: server port
      // 2FA: Port 465 uses TLS from the start, the others switch to TLS later.
      secure: port === 465, // 2FA: TLS from the start on port 465
      // 2FA: Only log in when a user is configured.
      auth: user ? { user, pass: process.env.SMTP_PASSWORD } : undefined, // 2FA: log in only when a user is configured
    }); // 2FA: end of this block
  } // 2FA: end of this block
}