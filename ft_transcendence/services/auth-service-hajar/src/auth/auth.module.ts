import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminSeeder } from './admin-seeder.service';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RefreshTokenService } from './services/refresh-token.service';
import { AdminController } from '../admin/admin.controller';
import { AdminService } from '../admin/admin.service';

@Module({
    imports: [
        PrismaModule,
        JwtModule.register({
            secret: process.env.JWT_SECRET,
            signOptions: {
                expiresIn: '1d',
            },
        }),
    ],
    controllers: [
        AuthController,
        AdminController
    ],
    providers: [
        AuthService,
        AdminService,
        AdminSeeder,
        JwtAuthGuard,
        RefreshTokenService
    ],
})
export class AuthModule {}