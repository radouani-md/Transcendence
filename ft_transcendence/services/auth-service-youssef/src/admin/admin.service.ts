import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto, UpdateUserDto } from './dto/admin.dto.js';
import * as bcrypt from 'bcryptjs'


@Injectable()
export class AdminService {

    constructor(private readonly prisma: PrismaService) { }

    public async getAllUsers() {
        const users = await this.prisma.user.findMany({
            select: {
                id: true,
                fullname: true,
                username: true,
                email: true,
                role: true,
                createdAt: true,
            },
            orderBy: {
                id: 'desc',
            },
        });

        return { users };
    }

    public async addUser(dto: CreateUserDto) {
        const { username, email, password, role, fullname } = dto;

        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new ConflictException('Email already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
            
        const user = await this.prisma.user.create({
            data: {
                username,
                fullname,
                email,
                password: hashedPassword,
                role,
            },
            select: {
                id: true,
                username: true,
                fullname: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });

        return { user };
    }

    public async updateUser(userId: number, body: UpdateUserDto) {

        const user = await this.prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user)
            throw new NotFoundException("user not found");

        const updateUser = await this.prisma.user.update({
            where: { id: userId },
            data: { username: body.username},
            select: {
                id: true,
                fullname: true,
                username: true,
                email: true,
                role: true
            }

        })

        return { updateUser };
    }

    public async deleteUser(userId: number) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId }
        })

        if (!user)
            throw new NotFoundException("the user not found");
        await this.prisma.user.delete({
            where: { id: userId }
        });

        return { message: "the user has been deleted" };
    }
}