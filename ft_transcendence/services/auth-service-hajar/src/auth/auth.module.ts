import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminSeeder } from './admin-seeder.service';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RefreshTokenService } from './services/refresh-token.service';
// Counts login attempts.
import { AttemptLimiterService } from './services/attempt-limiter.service';
// Sends the reset email.
import { MailService } from './services/mail.service';
// Creates the profile.
import { ProfileClientService } from './services/profile-client.service';
import { AdminController } from '../admin/admin.controller';
import { AdminService } from '../admin/admin.service';
//2FA
import { TwoFactorService } from './services/two-factor.service';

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
        // Session tokens.
        RefreshTokenService,
        // SEC-06: attempt counter.
        AttemptLimiterService,
        // FEAT-01: email sender.
        MailService,
        // ACC-03: profile creation with undo.
        ProfileClientService,
<<<<<<< HEAD
        //2FA: Sends and verifies the email codes.
=======
        // 2FA: Generates, encrypts and verifies authenticator secrets.
>>>>>>> main
        TwoFactorService,
    ],
})
export class AuthModule {}