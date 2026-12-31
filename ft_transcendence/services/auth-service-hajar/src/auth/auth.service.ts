import { Injectable, ConflictException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import * as bcrypt from "bcryptjs";
import { LoginDto } from "./dto/login.dto";
import { UnauthorizedException } from "@nestjs/common";
import { RefreshTokenService } from "./services/refresh-token.service";
// Counts the attempts.
import { AttemptLimiterService } from "./services/attempt-limiter.service";
// Sends the reset email.
import { MailService } from "./services/mail.service";
// Creates the profile.
import { ProfileClientService } from "./services/profile-client.service";
// Turns duplicate errors into 409.
import { rethrowDuplicate } from "../prisma/duplicate-error";
// Hash and secure random numbers.
import { createHash, randomBytes } from "crypto";
// Writes errors in the logs.
import { Logger } from "@nestjs/common";
// Type of the role.
import type { UserRole } from "../../generated/prisma/enums";
//2FA
import { TwoFactorService } from "./services/two-factor.service";
import { isUUID } from "class-validator";

// Attempts are counted during 15 minutes.
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
// SEC-06: 5 password attempts per window.
const MAX_PASSWORD_ATTEMPTS = 5;
// 3 reset emails per window.
const MAX_RESET_REQUESTS = 3;
// A reset link works for 30 minutes.
const RESET_TOKEN_LIFETIME_MS = 30 * 60 * 1000;

// add youssef
import { NotFoundException, BadRequestException } from "@nestjs/common";

//

@Injectable()
export class AuthService {
  // Logger with the name of this class.
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly refreshTokenService: RefreshTokenService,
    // Attempt counter.
    private readonly attemptLimiter: AttemptLimiterService,
    // Email sender.
    private readonly mailService: MailService,
    // Profile creation.
    private readonly profileClient: ProfileClientService,
    // 2FA: Generates QR codes and protects authenticator secrets.
    private readonly twoFactorService: TwoFactorService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: registerDto.email }, { username: registerDto.username }],
      },
    });

    if (existingUser) {
      throw new ConflictException("Email or username already exists");
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    const user = await this.prisma.user
      .create({
        data: {
          fullName: registerDto.fullName,
          username: registerDto.username,
          email: registerDto.email,
          password: hashedPassword,
          role: registerDto.role,
        },
        select: {
          id: true,
          fullName: true,
          username: true,
          email: true,
          role: true,
          createdAt: true,
        },
        // ACC-05: a duplicate value answers 409 instead of 500.
      })
      .catch((error) =>
        // Message sent to the client.
        rethrowDuplicate(error, "Email or username already exists"),
      );

    // ACC-03: if the profile fails, the user is removed.
    await this.profileClient.createProfileOrRemoveUser(user.id);

    // A new user always starts at session version 0.
    const accessToken = await this.signAccessToken(user, 0);

    const refreshToken = await this.refreshTokenService.create(user.id);

    return {
      message: "Account created successfully",
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: 86400,
      user,
    };
  }

  // The IP is needed to count the attempts.
  async login(loginDto: LoginDto, ip: string) {
    // One counter per IP and account.
    const attemptKey = `login:${ip}:${loginDto.email.toLowerCase()}`;

    // Count this attempt, throws 429 when there are too many.
    this.attemptLimiter.hit(
      attemptKey,
      MAX_PASSWORD_ATTEMPTS,
      ATTEMPT_WINDOW_MS,
    );

    const user = await this.prisma.user.findUnique({
      where: {
        email: loginDto.email,
      },
    });

    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    // Correct password: forget the failed password attempts.
    this.attemptLimiter.reset(attemptKey);

    // 2FA: Do not create a normal session before the second factor.
    if (user.twoFactorEnabled) {
      await this.twoFactorService.sendCode(user, "LOGIN"); // 2FA: email a code before finishing the login

      // This token is only for completing the second login step.
      // It is signed with a different secret from normal access tokens.
      const challengeToken = await this.jwtService.signAsync(
        {
          sub: user.id,
          purpose: "2fa-login",
        },
        {
          secret: this.twoFactorService.getChallengeSecret(), // 2FA: separate secret for the 2FA step
          expiresIn: "10m", // 2FA: same lifetime as the code
        },
      );

      return {
        requiresTwoFactor: true,
        challengeToken,
        message: "Two-factor verification required",
      };
    }

    // 2FA is disabled: continue with the normal login flow.
    const accessToken = await this.signAccessToken(user, user.sessionVersion);

    const refreshToken = await this.refreshTokenService.create(user.id);

    return {
      message: "Login successful",
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: 86400,
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    };
  }

  async setupTwoFactor(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true, // 2FA: name used in the email
        twoFactorEnabled: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    if (user.twoFactorEnabled) {
      throw new BadRequestException("2FA is already enabled");
    }

    await this.twoFactorService.sendCode(user, "ENABLE"); // 2FA: email a code to turn 2FA on

    return { message: "Verification code sent by email" }; // 2FA: the code itself is never in the answer
  }

  async enableTwoFactor(userId: string, code: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, twoFactorEnabled: true }, // 2FA: read only what we need
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    if (user.twoFactorEnabled) {
      throw new BadRequestException("2FA is already enabled");
    }

    await this.twoFactorService.consumeCode(user, "ENABLE", code); // 2FA: stop here if the code is wrong

    const { count } = await this.prisma.user.updateMany({ // 2FA: save it only if the user did not change
      where: { id: userId, email: user.email }, // 2FA: same user and same email
      data: { twoFactorEnabled: true, twoFactorEnabledAt: new Date() }, // 2FA: 2FA is now on, with the date
    }); // 2FA: end of this block

    if (count !== 1) { // 2FA: the email changed in the meantime
      throw new ConflictException("Your email changed. Please start again."); // 2FA: ask the user to start again
    }

    return { // 2FA: return the result
      message: "Two-factor authentication enabled successfully", // 2FA: success message
      twoFactorEnabled: true, // 2FA: 2FA is on
    }; // 2FA: end of this block
  } // 2FA: end of this block

  async disableTwoFactor(userId: string, password: string, ip: string) { // 2FA: turn 2FA off
    const attemptKey = `2fa-disable:${ip}:${userId}`; // 2FA: one counter per IP and user

    this.attemptLimiter.hit( // 2FA: count this try
      attemptKey, // 2FA: which counter to use
      MAX_PASSWORD_ATTEMPTS, // 2FA: 5 tries maximum
      ATTEMPT_WINDOW_MS, // 2FA: in 15 minutes
    );

    const user = await this.prisma.user.findUnique({ // 2FA: look for the user
      where: { id: userId }, // 2FA: search by user id
      select: { password: true }, // 2FA: we only need the password hash
    }); // 2FA: end of this block

    if (!user || !(await bcrypt.compare(password, user.password))) { // 2FA: unknown user or wrong password
      throw new UnauthorizedException("Current password is incorrect"); // 2FA: answer 401
    }

    this.attemptLimiter.reset(attemptKey); // 2FA: correct password: forget the failed tries

    await this.prisma.$transaction([ // 2FA: do both changes, or none
      this.prisma.user.update({ // 2FA: update the user
        where: { id: userId }, // 2FA: search by user id
        data: { twoFactorEnabled: false, twoFactorEnabledAt: null }, // 2FA: 2FA is now off
      }), // 2FA: end of this block
      this.prisma.twoFactorCode.deleteMany({ where: { userId } }), // 2FA: delete the unused codes
    ]); // 2FA: end of this block

    return {
      message: "Two-factor authentication disabled successfully", // 2FA: success message
      twoFactorEnabled: false, // 2FA: 2FA is off
    };
  }

  async verifyTwoFactorLogin(challengeToken: string, code: string) { // 2FA: second step of the login
    const secret = this.twoFactorService.getChallengeSecret(); // 2FA: secret of the 2FA step
    let payload: { sub: string; purpose: string };

    try {
      payload = await this.jwtService.verifyAsync(challengeToken, { secret }); // 2FA: check the temporary login token
    } catch {
      throw new UnauthorizedException("Invalid or expired login challenge");
    }

    if (
      payload.purpose !== "2fa-login" ||
      typeof payload.sub !== "string" ||
      !isUUID(payload.sub)
    ) {
      throw new UnauthorizedException("Invalid login challenge");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        fullName: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
        sessionVersion: true,
        twoFactorEnabled: true,
      },
    });

    if (!user || !user.twoFactorEnabled) { // 2FA: 2FA must still be on
      throw new UnauthorizedException("2FA verification failed");
    }

    await this.twoFactorService.consumeCode(user, "LOGIN", code); // 2FA: stop here if the code is wrong

    const accessToken = await this.signAccessToken(user, user.sessionVersion);
    const refreshToken = await this.refreshTokenService.create(user.id);

    return {
      message: "Login successful",
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: 86400,
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    };
  }

  async refresh(refreshToken: string) {
    // 1. Verify that the refresh token is valid.
    const storedToken = await this.refreshTokenService.verify(refreshToken);

    // 2. Find the user who owns this refresh token.
    // We select the information needed by the frontend.
    // User of this refresh token, with the session version.
    const account = await this.prisma.user.findUnique({
      where: { id: storedToken.userId },
      select: {
        // The session version stays internal (read it for the token, or hide it from the answer).
        sessionVersion: true,
        id: true,
        fullName: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    // 3. Stop if the user no longer exists.
    // The user was deleted.
    if (!account) {
      throw new UnauthorizedException("User no longer exists");
    }

    // Remove the version from the user sent to the browser.
    const { sessionVersion, ...user } = account;

    // 4. Revoke the old refresh token.
    // ACC-06: keep the old token valid for 30 seconds for the other tabs.
    await this.refreshTokenService.markRotated(storedToken.id);

    // 5. Generate a new access token.
    // Put the session version in the token.
    const accessToken = await this.signAccessToken(user, sessionVersion);

    // 6. Generate a new refresh token.
    const newRefreshToken = await this.refreshTokenService.create(user.id);

    // 7. Return the new tokens and the user's information.
    return {
      message: "Token refreshed successfully",
      accessToken,
      refreshToken: newRefreshToken,
      tokenType: "Bearer",
      expiresIn: 86400,
      user,
    };
  }
  // Logout: invalidate the refresh token stored in the database
  async logout(refreshToken?: string) {
    // If the browser has a refresh token, invalidate its database record
    if (refreshToken) {
      try {
        const storedToken = await this.refreshTokenService.verify(refreshToken);

        // Delete the refresh token so it cannot be used again
        // Close this session.
        await this.refreshTokenService.revoke(
          // Token to delete.
          storedToken.id,
          // Owner of the token.
          storedToken.userId,
        );
      } catch (error) {
        // An invalid or expired token should not prevent logout
        if (!(error instanceof UnauthorizedException)) {
          throw error;
        }
      }
    }

    return {
      message: "Logged out successfully",
    };
  }
  // mohammed

  public async getUsersByIds(userIds: string[]) {
    const users = await this.prisma.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
      select: {
        id: true,
        username: true,
        fullName: true,
      },
    });

    return users;
  }
  //

  // add youssef


  async getUsersIds(userIds: string[]) {
    return this.prisma.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
      select: {
        id: true,
        fullName: true,
        username: true,
      },
    });
  }
  
  public async getCurentUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },

      select: {
        id: true,
        fullName: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
        twoFactorEnabled: true, // 2FA: 2FA is on
      },
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    return user;
  }

  public async searchUser(query: string) {
    const search = query.trim();
    if (search.length < 2) return [];
    return this.prisma.user.findMany({
      where: {
        OR: [
          {
            username: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            fullName: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      },
      select: {
        id: true,
        username: true,
        fullName: true,
      },
      take: 8,
    });
  }

  public async getPublicUsers(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        username: true,
        role: true,
      },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return user;
  }

  async updateUsername(id: string, newUsername: string | undefined) {
    if (!id) throw new UnauthorizedException();

    const User = await this.prisma.user.findUnique({ where: { id } });

    if (!User) throw new NotFoundException("user not found");

    const updatedUser = await this.prisma.user
      .update({
        where: { id },
        data: {
          username: newUsername,
        },
        omit: {
          password: true,
          // The session version stays internal (read it for the token, or hide it from the answer).
          sessionVersion: true,
        },
        // ACC-05: a duplicate value answers 409 instead of 500.
      })
      .catch((error) =>
        // Message sent to the client.
        rethrowDuplicate(error, "Username already in use"),
      );
    return updatedUser;
  }

  async updatefullName(id: string, newfullName: string | undefined) {
    if (!id) throw new UnauthorizedException();
    if (!newfullName) throw new BadRequestException("fullName is required");

    const User = await this.prisma.user.findUnique({ where: { id } });

    if (!User) throw new NotFoundException("user not found");

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        fullName: newfullName,
      },
      omit: {
        password: true,
        // The session version stays internal (read it for the token, or hide it from the answer).
        sessionVersion: true,
      },
    });
    return {
      user: updatedUser,
    };
  }

  async updateEmail(id: string, newEmail: string | undefined) {
    if (!id) throw new UnauthorizedException();
    if (!newEmail) throw new BadRequestException("Email is required");

    const User = await this.prisma.user.findUnique({ where: { id } });

    if (!User) throw new NotFoundException("user not found");

    if (User.twoFactorEnabled && newEmail !== User.email) { // 2FA: a wrong new email would lock the user out
      throw new BadRequestException( // 2FA: answer 400
        "Turn off two-factor authentication before changing your email", // 2FA: message for the user
      ); // 2FA: end of this block
    } // 2FA: end of this block

    const existingUser = await this.prisma.user.findUnique({
      where: { email: newEmail },
    });
    if (existingUser && existingUser.id !== id)
      throw new ConflictException("Email already in use");

    const updatedUser = await this.prisma.user
      .update({
        where: { id: id },
        data: {
          email: newEmail,
        },
        omit: {
          password: true,
          // The session version stays internal (read it for the token, or hide it from the answer).
          sessionVersion: true,
        },
        // ACC-05: a duplicate value answers 409 instead of 500.
      })
      .catch((error) => rethrowDuplicate(error, "Email already in use"));
    return {
      message: "Email updated successfully",
      user: updatedUser,
    };
  }

  async changePassword(
    id: string,
    currentPassword: string | undefined,
    newPassword: string | undefined,
    confirmPassword: string | undefined,
    // IP for the attempt counter.
    ip: string,
  ) {
    if (!id) throw new UnauthorizedException();

    if (newPassword != confirmPassword)
      throw new BadRequestException("Passwords do not match");

    const user = await this.prisma.user.findUnique({
      where: { id: id },
      select: {
        id: true,
        password: true,
      },
    });
    if (!user) throw new NotFoundException("user not found");

    if (!newPassword || !currentPassword || !confirmPassword) {
      throw new BadRequestException("All password fields are required");
    }

    // One counter per IP and account.
    const attemptKey = `password:${ip}:${id}`;
    // Count this attempt, throws 429 when there are too many.
    this.attemptLimiter.hit(
      // Which counter to use.
      attemptKey,
      // Maximum number of attempts.
      MAX_PASSWORD_ATTEMPTS,
      // Length of the window.
      ATTEMPT_WINDOW_MS,
    );

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isCurrentPasswordValid)
      throw new UnauthorizedException("Current password is incorrect");

    const hashedPassword = await this.hashPassword(newPassword);

    // Correct password: forget the failed attempts.
    this.attemptLimiter.reset(attemptKey);

    // SEC-07: save the password and close all sessions.
    const updatedUser = await this.replacePassword(id, hashedPassword);

    return {
      message: "Password updated successfully",
      // New access token for this browser.
      accessToken: await this.signAccessToken(
        // The user.
        updatedUser,
        // The new session version.
        updatedUser.sessionVersion,
      ),
      // New refresh token for this browser.
      refreshToken: await this.refreshTokenService.create(id),
    };
  }

  // FEAT-01: ask for a reset link.
  forgotPassword(email: string) {
    // Send a fresh reset link every time this method is called.
    // Do not wait, so the response time does not reveal if the email exists.
    void this.sendResetLink(email).catch((error) =>
      // Keep email errors in the logs.
      this.logger.error("Password reset email failed", error),
    );

    return {
      // Same answer for every email, whether the account exists or not.
      message:
        "Please enter a valid email address already used to create an account. The reset link will be sent to your mailbox.",
    };
  }

  // FEAT-01: save the new password with the token of the link.
  async resetPassword(
    // Token from the link.
    token: string,
    // New password.
    newPassword: string,
    // Confirmation.
    confirmPassword: string,
  ) {
    // Both passwords must be equal.
    if (newPassword !== confirmPassword)
      throw new BadRequestException("Passwords do not match");

    // The database only knows the hash.
    const tokenHash = this.hashResetToken(token);
    // Look for the link.
    const storedToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    // Unknown or expired link.
    if (!storedToken || storedToken.expiresAt <= new Date())
      throw new BadRequestException("Invalid or expired reset link");

    // Never save a password in clear text.
    const hashedPassword = await this.hashPassword(newPassword);

    // Delete the link first: only one request can succeed, so it works once.
    const { count } = await this.prisma.passwordResetToken.deleteMany({
      where: { id: storedToken.id },
    });
    // Another request already used this link.
    if (count === 0)
      throw new BadRequestException("Invalid or expired reset link");

    // Save the password and close all sessions.
    await this.replacePassword(storedToken.userId, hashedPassword);

    // Success message.
    return { message: "Password reset successfully" };
  }

  // Create the link and send the email.
  private async sendResetLink(email: string) {
    // Look for the account.
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, fullName: true },
    });
    // Unknown email: stop silently.
    if (!user) return;

    // 64 random characters, impossible to guess.
    const token = randomBytes(32).toString("hex");

    // Clean the table.
    await this.prisma.passwordResetToken.deleteMany({
      // Only the expired links of this user.
      where: { userId: user.id, expiresAt: { lte: new Date() } },
    });
    // Save the new link.
    await this.prisma.passwordResetToken.create({
      data: {
        // Save the hash, not the token.
        tokenHash: this.hashResetToken(token),
        // Owner of the link.
        userId: user.id,
        // Valid for 30 minutes.
        expiresAt: new Date(Date.now() + RESET_TOKEN_LIFETIME_MS),
      },
    });

    // Fixed address from .env, never from the request, so nobody can fake it.
    const appUrl = process.env.APP_URL || "https://localhost:8443";
    // Send the email.
    await this.mailService.sendPasswordReset(
      // Receiver.
      user.email,
      // Name used in the greeting.
      user.fullName,
      // The token is after the #, so it never reaches the server logs.
      `${appUrl}/reset-password#token=${token}`,
    );
  }

  // Shared by the password change and the reset.
  private async replacePassword(userId: string, hashedPassword: string) {
    // All three operations succeed, or none.
    const [user] = await this.prisma.$transaction([
      // Update the user.
      this.prisma.user.update({
        where: { id: userId },
        // New password, and +1 on the version closes the old access tokens.
        data: { password: hashedPassword, sessionVersion: { increment: 1 } },
      }),
      // Close all sessions.
      this.prisma.refreshToken.deleteMany({ where: { userId } }),
      // Cancel the other reset links.
      this.prisma.passwordResetToken.deleteMany({ where: { userId } }),
    ]);

    // User with the new version.
    return user;
  }

  // SHA-256 is enough because the token is long and random.
  private hashResetToken(token: string) {
    // Return the hash as text.
    return createHash("sha256").update(token.toLowerCase()).digest("hex");
  }

  // One place that creates the access tokens.
  private signAccessToken(
    // Values saved in the token.
    user: { id: string; email: string; role: UserRole; fullName: string },
    // Current session version of the user.
    sessionVersion: number,
  ) {
    // Sign with JWT_SECRET.
    return this.jwtService.signAsync({
      // User id.
      sub: user.id,
      // Receiver.
      email: user.email,
      // Role.
      role: user.role,
      // Name used in the greeting.
      fullName: user.fullName,
      // SEC-07: compared with the database at each request.
      ver: sessionVersion,
    });
  }

  async deleteUser(id: string | undefined, token: string) {

    if (!id) throw new UnauthorizedException();

    const profile = await fetch("http://profile-service:3000/api/profile/me/delete",{
      method: "DELETE",
      headers: {
        Authorization: `${token}`,
      },
    })

    if (!profile.ok)
      throw new Error(`Failed to delet profile: ${profile.status}`);
    
    // const chat = await fetch("http://profile-service:3000/api/chat/me/delete",{
    //   method: "DELETE",
    //   headers: {
    //     Authorization: `${token}`,
    //   },
    // })

    // if (!chat.ok)
    //   throw new Error(`Failed to delete chat: ${chat.status}`);

    const Post = await fetch(`http://social-service:3000/api/post/user`,{
        method: "DELETE",
        headers: {
            Authorization: `${token}`,
        },
    },);

    if (!Post.ok) {
        throw new Error(
            `Auth Service delete failed: ${Post.status}`
        );
    }

    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) throw new NotFoundException("user not found");

    await this.prisma.user.delete({ where: { id } });
    return {
      message: "user delete successfully",
    };
  }

  private async hashPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }
  //
}