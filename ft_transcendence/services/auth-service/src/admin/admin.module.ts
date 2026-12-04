import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { JwtModule } from '@nestjs/jwt';

@Module({
    imports: [
        JwtModule.register({}),
        PrismaModule
    ],
    controllers: [AdminController],
    providers: [AdminService],
})
export class AdminModule {}