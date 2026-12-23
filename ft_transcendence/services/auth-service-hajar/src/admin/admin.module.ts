import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { JwtModule } from '@nestjs/jwt';
// Service that creates the profile.
import { ProfileClientService } from '../auth/services/profile-client.service.js';

@Module({
    imports: [
        JwtModule.register({}),
        PrismaModule
    ],
    controllers: [AdminController],
    // AdminService now needs ProfileClientService.
    providers: [AdminService, ProfileClientService],
})
export class AdminModule {}