
import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AdminSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeeder.name);

  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap() {
    const email = process.env.ADMIN_EMAIL;
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !username || !password) {
      throw new Error('Admin environment variables are missing');
    }

    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      if (
        existingUser.email === email &&
        existingUser.username === username &&
        existingUser.role === 'admin'
      ) {
        this.logger.log('Initial admin already exists');
        return;
      }

      throw new Error(
        'Admin email or username is already used by another account',
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await this.prisma.user.create({
      data: {
        fullName: 'Administrator',
        email,
        username,
        password: hashedPassword,
        role: 'admin',
      },
    });

    this.logger.log('Initial admin created successfully');
  }
}