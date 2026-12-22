import {
  Controller,
  Post,
  Body,
  Res,
  Req,
  UnauthorizedException,
  Query,
} from "@nestjs/common";
import type { Response, Request } from "express";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { UsersBatchDto } from "./dto/users-batch.dto";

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
} from "@nestjs/common";
import { CurrentUser } from "./decorators/current-user.decorator";

import { UpdatefullNameDto } from "./dto/update-fullname.dto.js";
import { UpdateUsernameDto } from "./dto/update-username.dto.js";
import { ChangePasswordDto } from "./dto/change-password.dto.js";
import { UpdateEmailDto } from "./dto/update-email.dto.js";

interface AuthenticateReqoust {
  user?: {
    id: string;
    username: string;
    fullName: string;
    email: string;
    role: string;
  };
}
//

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
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return responseBody;
  }

  @Post("login")
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(loginDto);

    const { refreshToken, ...responseBody } = result;

    response.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return responseBody;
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
      secure: process.env.NODE_ENV === "production",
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
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/auth",
      });
    }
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
  public getSearchUser(@Query("q") query: string) {
    return this.authService.searchUser(query ?? "");
  }

  @Get("users/:userId")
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
  changePassword(
    @CurrentUser() payload: JWTPayloadType,
    @Body() body: ChangePasswordDto,
  ) {
    return this.authService.changePassword(
      payload.sub,
      body.currentPassword,
      body.newPassword,
      body.confirmPassword,
    );
  }

  // @Delete("delete:userId")
  // @UseGuards(JwtAuthGuard)
  // deleteUser(@Param("userId", ParseUUIDPipe) userId: string) {
  //   return this.authService.deleteUser(userId);
  // }
  @Delete("delete")
  @UseGuards(JwtAuthGuard)
  deleteUser(@Req() request: AuthenticateReqoust) {
    const userId = request?.user?.id;
    return this.authService.deleteUser(userId);
  }
  //
}

// add youssef folder decorators
