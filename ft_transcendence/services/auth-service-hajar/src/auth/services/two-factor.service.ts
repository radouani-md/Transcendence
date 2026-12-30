import { // 2FA: start of the import list
  Injectable, // 2FA: lets Nest inject this service
  Logger, // 2FA: writes in the logs
  ServiceUnavailableException, // 2FA: error 503
  UnauthorizedException, // 2FA: error 401
} from "@nestjs/common"; // 2FA: Nest tools
import { createHmac, randomInt, timingSafeEqual } from "crypto"; // 2FA: hash, random code and safe comparison
import type { TwoFactorPurpose } from "../../../generated/prisma/enums"; // 2FA: type of the purpose
import { PrismaService } from "../../prisma/prisma.service"; // 2FA: database access
import { AttemptLimiterService } from "./attempt-limiter.service"; // 2FA: counts the tries
import { MailService } from "./mail.service"; // 2FA: sends the emails

const CODE_LIFETIME_MS = 10 * 60 * 1000; // 2FA: a code works for 10 minutes
const MAX_CODE_ATTEMPTS = 5; // 2FA: 5 tries per code
const MAX_EMAILS = 5; // 2FA: 5 emails maximum
const EMAIL_WINDOW_MS = 15 * 60 * 1000; // 2FA: in 15 minutes

@Injectable()
export class TwoFactorService {
  private readonly logger = new Logger(TwoFactorService.name); // 2FA: logger with the name of this class

  constructor( // 2FA: tools given by Nest
    private readonly prisma: PrismaService, // 2FA: database access
    private readonly mailService: MailService, // 2FA: sends the emails
    private readonly attemptLimiter: AttemptLimiterService, // 2FA: counts the emails
  ) {} // 2FA: nothing else to do

  getChallengeSecret(): Buffer { // 2FA: secret used for the 2FA step
    const secret = process.env.TWO_FACTOR_CHALLENGE_SECRET; // 2FA: read it from the env file

    if (!secret || !/^[0-9a-fA-F]{64}$/.test(secret)) { // 2FA: missing or wrong format
      throw new Error(
        "TWO_FACTOR_CHALLENGE_SECRET must contain exactly 64 hexadecimal characters", // 2FA: message for the developer
      );
    }

    return Buffer.from(secret, "hex"); // 2FA: turn the text into bytes
  }

  async sendCode( // 2FA: create a code and send it
    user: { id: string; email: string; fullName: string }, // 2FA: the user who receives it
    purpose: TwoFactorPurpose, // 2FA: turn on 2FA, or log in
  ) { // 2FA: end of the parameters
    this.attemptLimiter.hit( // 2FA: count this try
      this.emailLimitKey(user.id, purpose), // 2FA: which counter to use
      MAX_EMAILS, // 2FA: 5 emails maximum
      EMAIL_WINDOW_MS, // 2FA: in 15 minutes
    ); // 2FA: end of this block

    const code = randomInt(0, 1_000_000).toString().padStart(6, "0"); // 2FA: random code from 000000 to 999999
    const data = { // 2FA: values to save
      codeHash: this.hashCode(user, purpose, code), // 2FA: save the hash, not the code
      attempts: 0, // 2FA: no try yet
      expiresAt: new Date(Date.now() + CODE_LIFETIME_MS), // 2FA: valid for 10 minutes
    };

    await this.prisma.twoFactorCode.upsert({ // 2FA: create the row or replace the old code
      where: { userId_purpose: { userId: user.id, purpose } }, // 2FA: row of this user and purpose
      create: { userId: user.id, purpose, ...data }, // 2FA: first code of this user
      update: data, // 2FA: a new code replaces the old one
    }); // 2FA: end of this block

    try { // 2FA: try the action
      await this.mailService.sendTwoFactorCode(user.email, user.fullName, code); // 2FA: send the email
    } catch (error) { // 2FA: the email failed
      this.logger.error("Two-factor email failed", error); // 2FA: keep the real reason in the logs
      throw new ServiceUnavailableException( // 2FA: answer 503
        "The verification email could not be sent. Please try again later.", // 2FA: message for the user
      ); // 2FA: end of this block
    }
  } // 2FA: end of this block

  async consumeCode( // 2FA: check a code and use it
    user: { id: string; email: string }, // 2FA: owner of the code
    purpose: TwoFactorPurpose, // 2FA: turn on 2FA, or log in
    code: string, // 2FA: code typed by the user
  ) { // 2FA: end of the parameters
    const { count: allowed } = await this.prisma.twoFactorCode.updateMany({ // 2FA: count this try only if the code can still be used
      where: { // 2FA: conditions
        userId: user.id, // 2FA: same user
        purpose, // 2FA: same purpose
        attempts: { lt: MAX_CODE_ATTEMPTS }, // 2FA: less than 5 tries
        expiresAt: { gt: new Date() }, // 2FA: not expired
      }, // 2FA: end of this block
      data: { attempts: { increment: 1 } }, // 2FA: add one try
    }); // 2FA: end of this block
    const stored = // 2FA: saved code
      allowed === 1 // 2FA: the try is allowed
        ? await this.prisma.twoFactorCode.findUnique({ // 2FA: read the saved code
            where: { userId_purpose: { userId: user.id, purpose } }, // 2FA: row of this user and purpose
          }) // 2FA: end of this block
        : null; // 2FA: not allowed: no code
    const codeHash = this.hashCode(user, purpose, code); // 2FA: hash of the typed code

    if (
      !stored || // 2FA: no code, expired, or too many tries
      !timingSafeEqual(Buffer.from(stored.codeHash), Buffer.from(codeHash)) // 2FA: wrong code
    ) {
      throw new UnauthorizedException("Invalid or expired verification code"); // 2FA: answer 401
    }

    const { count: consumed } = await this.prisma.twoFactorCode.deleteMany({ // 2FA: delete the code, so it works once
      where: { id: stored.id, codeHash }, // 2FA: this row, with this code
    });

    if (consumed !== 1) { // 2FA: another request already used it
      throw new UnauthorizedException("Invalid or expired verification code"); // 2FA: answer 401
    }

    this.attemptLimiter.reset(this.emailLimitKey(user.id, purpose)); // 2FA: success: forget the sent emails
  } // 2FA: end of this block

  private emailLimitKey(userId: string, purpose: TwoFactorPurpose) { // 2FA: name of the email counter
    return `2fa-email:${purpose}:${userId}`; // 2FA: one counter per user and purpose
  } // 2FA: end of this block

  private hashCode( // 2FA: hash linked to the user, the email and the purpose
    user: { id: string; email: string }, // 2FA: owner of the code
    purpose: TwoFactorPurpose, // 2FA: turn on 2FA, or log in
    code: string, // 2FA: code typed by the user
  ) { // 2FA: end of the parameters
    return createHmac("sha256", this.getChallengeSecret()) // 2FA: hash with the secret key
      .update(`email-code:${purpose}:${user.id}:${user.email}:${code}`) // 2FA: the values to protect
      .digest("hex"); // 2FA: return it as text
  }
}
