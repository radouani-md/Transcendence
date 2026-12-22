import { Injectable, ConflictException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import * as bcrypt from "bcryptjs";
import { LoginDto } from "./dto/login.dto";
import { UnauthorizedException } from "@nestjs/common";
import { RefreshTokenService } from "./services/refresh-token.service";

// add youssef
import { NotFoundException, BadRequestException } from "@nestjs/common";

//

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly refreshTokenService: RefreshTokenService,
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

    const user = await this.prisma.user.create({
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
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    const refreshToken = await this.refreshTokenService.create(user.id);

    const response = await fetch(
      `http://profile-service:3000/api/profile/me/internal`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-internal-key": process.env.INTERNAL_API_KEY!,
        },
        body: JSON.stringify({
          userId: user.id,
        }),
      },
    );

    if (!response.ok) {
      console.error("Profile status:", response.status);
      console.error("Profile error:", await response.text());

      throw new Error("Failed to create user profile");
    }

    return {
      message: "Account created successfully",
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: 86400,
      user,
    };
  }

  async login(loginDto: LoginDto) {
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

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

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
    const user = await this.prisma.user.findUnique({
      where: { id: storedToken.userId },
      select: {
        id: true,
        fullName: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    // 3. Stop if the user no longer exists.
    if (!user) {
      throw new UnauthorizedException("User no longer exists");
    }

    // 4. Revoke the old refresh token.
    await this.refreshTokenService.revoke(storedToken.id);

    // 5. Generate a new access token.
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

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
        await this.refreshTokenService.revoke(storedToken.id);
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

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        username: newUsername,
      },
      omit: {
        password: true,
      },
    });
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

    const existingUser = await this.prisma.user.findUnique({
      where: { email: newEmail },
    });
    if (existingUser && existingUser.id !== id)
      throw new ConflictException("Email already in use");

    const updatedUser = await this.prisma.user.update({
      where: { id: id },
      data: {
        email: newEmail,
      },
      omit: {
        password: true,
      },
    });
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

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isCurrentPasswordValid)
      throw new UnauthorizedException("Current password is incorrect");

    const hashedPassword = await this.hashPassword(newPassword);

    await this.prisma.user.update({
      where: { id: id },
      data: {
        password: hashedPassword,
      },
      omit: {
        password: true,
      },
    });
    return {
      message: "Password updated successfully",
    };
  }

  async deleteUser(id: string| undefined) {
    if (!id) throw new UnauthorizedException();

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
