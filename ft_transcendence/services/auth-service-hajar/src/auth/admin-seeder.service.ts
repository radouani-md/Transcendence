
import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
// Password strength check.
import { assertStrongAdminPassword } from '../config/check-secrets';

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
        existingUser.role === 'ADMIN'
      ) {
        this.logger.log('Initial admin already exists');
        return;
      }

      throw new Error(
        'Admin email or username is already used by another account',
      );
    }

    // SEC-05: never create the admin with a weak password.
    assertStrongAdminPassword(password);

    const hashedPassword = await bcrypt.hash(password, 12);

    await this.prisma.user.create({
      data: {
        fullName: 'Administrator',
        email,
        username,
        password: hashedPassword,
        role: 'ADMIN',
      },
    });

    this.logger.log('Initial admin created successfully');
  }
}