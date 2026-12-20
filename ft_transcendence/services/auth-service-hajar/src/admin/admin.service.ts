import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto, UpdateUserDto } from './dto/admin.dto.js';
import * as bcrypt from 'bcryptjs'


@Injectable()
export class AdminService {

    constructor(private readonly prisma: PrismaService) { }

    public async getAllUsers(cursor: string | undefined) {
        const limit = 10;

        const users = await this.prisma.user.findMany({
            where: {
                ...(cursor !== undefined && {
                    id: {lt: cursor }
                })
            },
            take: limit + 1,

            select: {
                id: true,
                fullName: true,
                username: true,
                email: true,
                role: true,
                createdAt: true,
            },
            orderBy: {
                id: 'desc',
            },
        });
        
        const hasMoreUsers: boolean = users.length > limit;

        if (hasMoreUsers)
            users.pop();

        const nextCursor = hasMoreUsers ?
            users[limit - 1].id
            : null


        return ({ users, hasMoreUsers, nextCursor });
    }

    public async addUser(dto: CreateUserDto) {
        const { username, email, password, role, fullName } = dto;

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
                fullName,
                email,
                password: hashedPassword,
                role,
            },
            select: {
                id: true,
                username: true,
                fullName: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });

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

        return { user };
    }

    public async updateUser(userId: string, body: UpdateUserDto) {

        const user = await this.prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user)
            throw new NotFoundException("user not found");

        const updateUser = await this.prisma.user.update({
            where: { id: userId },
            data: { username: body.username },
            select: {
                id: true,
                fullName: true,
                username: true,
                email: true,
                role: true
            }

        })

        return { updateUser };
    }

    public async deleteUser(userId: string) {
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