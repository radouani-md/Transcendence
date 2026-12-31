import {
  Controller,
  Post,
  Body,
  Res,
  Req,
  UnauthorizedException,
  Query,
  // Gives the IP address of the client.
  Ip,
  BadRequestException,
  // Lets us choose the success code.
  HttpCode,
} from "@nestjs/common";
import type { Response, Request } from "express";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { UsersBatchDto } from "./dto/users-batch.dto";
// Body of the forgot password route.
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
// Body of the reset password route.
import { ResetPasswordDto } from "./dto/reset-password.dto";

//add youssef
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import type { JWTPayloadType } from "./decorators/current-user.decorator";
import {
  Get,
  UseGuards,
  Patch,
  Delete,
  ParseUUIDPipe,
  Param,
  Headers
} from "@nestjs/common";
import { CurrentUser } from "./decorators/current-user.decorator";

import { UpdatefullNameDto } from "./dto/update-fullname.dto.js";
import { UpdateUsernameDto } from "./dto/update-username.dto.js";
import { ChangePasswordDto } from "./dto/change-password.dto.js";
import { UpdateEmailDto } from "./dto/update-email.dto.js";
//2FA
import { EnableTwoFactorDto } from "./dto/enable-two-factor.dto";
import { DisableTwoFactorDto } from "./dto/disable-two-factor.dto"; // 2FA: checks the body of the disable route
// 2FA: 2FA: Validate the challenge token and email code during login.
import { VerifyTwoFactorDto } from "./dto/verify-two-factor.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.register(registerDto);

    const { refreshToken, ...responseBody } = result;

    response.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      // SEC-12: the cookie is only sent over HTTPS.
      secure: true,
      sameSite: "lax",
      path: "/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return responseBody;
  }

  @Post("login")
  async login(
    @Body() loginDto: LoginDto,
    @Ip() ip: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(loginDto, ip);

    // 2FA is required: return the challenge without setting a refresh cookie.
    if ("challengeToken" in result) {
      return result;
    }

    // Normal login: keep the existing refresh-token cookie behavior.
    const { refreshToken, ...responseBody } = result;

    response.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return responseBody;
  }

  // FEAT-01: ask for a reset link.
  @Post("forgot-password")
  // Nothing is created, so answer 200 instead of 201.
  @HttpCode(200)
  // SEC-06: needed to count the attempts per IP.
  fforgotPassword(@Body() body: ForgotPasswordDto) {
    // The service sends the email.
    return this.authService.forgotPassword(body.email);
  }

  // FEAT-01: save the new password.
  @Post("reset-password")
  // Nothing is created, so answer 200 instead of 201.
  @HttpCode(200)
  // Needs the token and the new password.
  resetPassword(@Body() body: ResetPasswordDto) {
    // The service checks the token.
    return this.authService.resetPassword(
      // Token of the link.
      body.token,
      // New password.
      body.newPassword,
      // Confirmation of the new password.
      body.confirmPassword,
    );
  }

  @Post("refresh")
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const refreshToken = request.cookies?.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException("Refresh token is missing");
    }

    const result = await this.authService.refresh(refreshToken);

    const { refreshToken: newRefreshToken, ...responseBody } = result;

    response.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      // SEC-12: the cookie is only sent over HTTPS.
      secure: true,
      sameSite: "lax",
      path: "/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return responseBody;
  }
  // Logout endpoint
  @Post("logout")
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    try {
      // Get the refresh token from the browser's HttpOnly cookie
      const refreshToken = request.cookies?.refreshToken;

      // Invalidate the refresh token in the database
      return await this.authService.logout(refreshToken);
    } finally {
      // Remove the refresh token cookie from the browser
      response.clearCookie("refreshToken", {
        httpOnly: true,
        // SEC-12: the cookie is only sent over HTTPS.
        secure: true,
        sameSite: "lax",
        path: "/auth",
      });
    }
  }

  @Post("2fa/setup")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  setupTwoFactor(@CurrentUser() payload: JWTPayloadType) {
    return this.authService.setupTwoFactor(payload.sub);
  }

  @Post("2fa/enable")
  @HttpCode(200) // 2FA: answer 200, nothing is created
  @UseGuards(JwtAuthGuard)
  enableTwoFactor( // 2FA: turn 2FA on
    @CurrentUser() payload: JWTPayloadType, // 2FA: the logged in user
    @Body() body: EnableTwoFactorDto, // 2FA: contains the code
  ) {
    return this.authService.enableTwoFactor(payload.sub, body.code); // 2FA: the service checks the code
  } // 2FA: end of this block

  @Post("2fa/disable") // 2FA: route to turn 2FA off
  @HttpCode(200) // 2FA: answer 200, nothing is created
  @UseGuards(JwtAuthGuard) // 2FA: only for logged in users
  disableTwoFactor( // 2FA: turn 2FA off
    @CurrentUser() payload: JWTPayloadType, // 2FA: the logged in user
    @Body() body: DisableTwoFactorDto, // 2FA: contains the password
    @Ip() ip: string, // 2FA: IP used to count the tries
  ) { // 2FA: end of the parameters
    return this.authService.disableTwoFactor(payload.sub, body.password, ip); // 2FA: the service checks the password
  }

  @Post("2fa/verify")
  @HttpCode(200)
  async verifyTwoFactorLogin(
    @Body() body: VerifyTwoFactorDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.verifyTwoFactorLogin(
      body.challengeToken,
      body.code,
    );

    // Keep the refresh token out of the JSON response.
    const { refreshToken, ...responseBody } = result;

    // Create the same secure refresh cookie used by normal login.
    response.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return responseBody;
  }

  // add mohammed

  @Post("users/batch")
  public getUsersByIds(@Body() body: UsersBatchDto) {
    return this.authService.getUsersByIds(body.userIds);
  }
  //
  // add youssef

  @Get("current-user")
  @UseGuards(JwtAuthGuard)
  public getCurrentUser(@CurrentUser() payload: JWTPayloadType) {
    return this.authService.getCurentUser(payload.sub);
  }

  @Get("users/search")
  // @UseGuards(JwtAuthGuard)
  public getSearchUser(@Query("q") query: string) {
    return this.authService.searchUser(query ?? "");
  }

  @Get("users/:userId")
  // @UseGuards(JwtAuthGuard)
  async getPublicUser(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.authService.getPublicUsers(userId);
  }

  @Patch("username")
  @UseGuards(JwtAuthGuard)
  updateUsername(
    @CurrentUser() payload: JWTPayloadType,
    @Body() body: UpdateUsernameDto,
  ) {
    return this.authService.updateUsername(payload.sub, body.username);
  }

  @Patch("fullName")
  @UseGuards(JwtAuthGuard)
  updatefullName(
    @CurrentUser() payload: JWTPayloadType,
    @Body() body: UpdatefullNameDto,
  ) {
    return this.authService.updatefullName(payload.sub, body.fullName);
  }

  @Patch("email")
  @UseGuards(JwtAuthGuard)
  updateEmail(
    @CurrentUser() payload: JWTPayloadType,
    @Body() body: UpdateEmailDto,
  ) {
    return this.authService.updateEmail(payload.sub, body.email);
  }

  @Patch("password")
  @UseGuards(JwtAuthGuard)
  // async because we now also set a cookie.
  async changePassword(
    @CurrentUser() payload: JWTPayloadType,
    @Body() body: ChangePasswordDto,
    // SEC-06: needed to count the attempts per IP.
    @Ip() ip: string,
    // Lets us set the cookie and still return JSON.
    @Res({ passthrough: true }) response: Response,
  ) {
    // Separate the refresh token, it must never be in the JSON answer.
    const { refreshToken, ...responseBody } =
      // Change the password and open a new session.
      await this.authService.changePassword(
        // Id of the logged in user.
        payload.sub,
        // Old password, checked first.
        body.currentPassword,
        // New password.
        body.newPassword,
        // Confirmation of the new password.
        body.confirmPassword,
        // IP for the attempt counter.
        ip,
      );

    // SEC-07: give a new session to this browser, the other ones are closed.
    response.cookie("refreshToken", refreshToken, {
      // JavaScript cannot read the cookie.
      httpOnly: true,
      // SEC-12: the cookie is only sent over HTTPS.
      secure: true,
      // Other websites cannot send it with their requests.
      sameSite: "lax",
      // Only sent to the auth routes.
      path: "/auth",
      // Valid for 7 days.
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Answer without the refresh token.
    return responseBody;
  }

  @Delete("delete")
  @UseGuards(JwtAuthGuard)
  deleteUser(@CurrentUser() payload: JWTPayloadType,
    @Headers("authorization") authorization: string,
  ) {

    return this.authService.deleteUser(payload.sub, authorization);
  }

  @Post("internal/users/batch")
  // @UseGuards(JwtAuthGuard)
  getUsersIds(@Body("userIds") userIds: string[],) {

      if (
        !Array.isArray(userIds) ||
        userIds.length > 100 ||
        !userIds.every(
          (id) => typeof id === "string" && id.length > 0
        )
      ) {
        throw new BadRequestException("Invalid userIds");
      }

      return this.authService.getUsersIds(userIds);
  }
  //
}

// add youssef folder decorators