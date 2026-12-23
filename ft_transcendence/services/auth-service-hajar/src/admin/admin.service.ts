import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto, UpdateUserDto } from './dto/admin.dto.js';
import * as bcrypt from 'bcryptjs'
// Turns duplicate errors into 409.
import { rethrowDuplicate } from '../prisma/duplicate-error.js';
// Service that creates the profile.
import { ProfileClientService } from '../auth/services/profile-client.service.js';


@Injectable()
export class AdminService {

    constructor(
        // Database access.
        private readonly prisma: PrismaService,
        // Creates the profile or undoes the user.
        private readonly profileClient: ProfileClientService,
    ) { }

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
        // ACC-05: a duplicate value answers 409 instead of 500.
        }).catch((error) =>
            // Message when the email or username is taken.
            rethrowDuplicate(error, 'Email or username already exists'),
        );

        // ACC-03: if the profile fails, the user is removed.
        await this.profileClient.createProfileOrRemoveUser(user.id);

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

        // ACC-05: a duplicate value answers 409 instead of 500.
        }).catch((error) =>
            // Message when the username is taken.
            rethrowDuplicate(error, 'Username already in use'),
        );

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