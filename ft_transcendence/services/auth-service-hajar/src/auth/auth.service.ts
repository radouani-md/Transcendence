import { Injectable, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { UnauthorizedException } from '@nestjs/common';
import { RefreshTokenService } from './services/refresh-token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly refreshTokenService: RefreshTokenService,
  ) { }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: registerDto.email }, { username: registerDto.username }],
      },
    });

    if (existingUser) {
      throw new ConflictException('Email or username already exists');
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
      fullName: user.fullName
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
      message: 'Account created successfully',
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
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
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName
    });

    const refreshToken = await this.refreshTokenService.create(user.id);

    return {
      message: 'Login successful',
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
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
      throw new UnauthorizedException('User no longer exists');
    }

    // 4. Revoke the old refresh token.
    await this.refreshTokenService.revoke(storedToken.id);

    // 5. Generate a new access token.
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName
    });

    // 6. Generate a new refresh token.
    const newRefreshToken = await this.refreshTokenService.create(user.id);

    // 7. Return the new tokens and the user's information.
    return {
      message: 'Token refreshed successfully',
      accessToken,
      refreshToken: newRefreshToken,
      tokenType: 'Bearer',
      expiresIn: 86400,
      user,
    };
  }

  public async getUsersByIds(userIds: string[]) {

    const users = await this.prisma.user.findMany({
      where: {
        id: {
          in: userIds
        }
      },
      select: {
        id: true,
        username: true,
        fullName: true
      }
    });

    return users;
  }


}
