import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcryptjs'; 
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { join } from 'node:path';
import { unlinkSync } from 'node:fs';
import { DEFAULT_AVATAR_IMAGE,
    DEFAULT_COVER_IMAGE,
    IMAGE_PATH_USERS,
    IMAGE_PATH_COVER,
 } from '../constants/constants.js';

@Injectable()
export class ProfileService {
    constructor (
        private readonly prisma : PrismaService,
    ){}

    // private async hashPassword(password: string){
    //     const salt = await bcrypt.genSalt(10);
    //     return bcrypt.hash(password, salt);
    // }

    async createProfile(userId: number) {
        return this.prisma.profile.upsert({
            where : {
                userId: userId,
            },
            update: {},
            create: {
                userId: userId,
            },
        });
    }

    async getProfile(userId : number) {
        return this.prisma.profile.findUnique({
            where: {userId}
        });
    }


    async updateUsername(userId: number | undefined, newUsername: string | undefined) {

        if (!Number.isInteger(userId) || !userId)
            throw new UnauthorizedException();

        const user = await this.getProfile(userId);

        if (!user)
            throw new NotFoundException('Profile not found');

        const updatedUser = await this.prisma.profile.update({
            where:{id: userId},
            data:{
                username: newUsername,
            }
        });
        return updatedUser;
    }

    

    async updateBio(userId: number | undefined, newBio: string | undefined) {

        if (!Number.isInteger(userId) || !userId)
            throw new UnauthorizedException();

        const profile = await this.getProfile(userId);
        if (!profile)
            throw new NotFoundException('Profile not found');

        const updatedProfile = await this.prisma.profile.update({
            where:{userId},
            data:{
                bio: newBio,
            }
        });
        return updatedProfile;
    }

    public async setProfileImage(userId: number, newProfileImage: string){
        const user = await this.getProfile(userId);
        if (!user)
            throw new NotFoundException("user not found");
        const oldAvatar = user.avatarUrl;

        const uploadImage = await this.prisma.profile.update({
            where: { userId: userId },
            data: {
                avatarUrl: newProfileImage,
            }
        });

        if (oldAvatar !== DEFAULT_AVATAR_IMAGE){
            const imagePath = join(process.cwd(), `${IMAGE_PATH_USERS}${user.avatarUrl}`);
            unlinkSync(imagePath);
        }

        return uploadImage;
    }


    public async setProfileCoverImage(userId: number, newProfileConverImage: string){
        const user = await this.getProfile(userId);

        if (!user)
            throw new NotFoundException("user not found");

        const oldCover =  user.coverUrl;

        const uploadImage = await this.prisma.profile.update({
            where: { userId: userId },
            data: {
                coverUrl: newProfileConverImage,
            }
        });

        if (oldCover !== DEFAULT_COVER_IMAGE) {
            const imagePath = join(process.cwd(), `${IMAGE_PATH_COVER}${user.coverUrl}`);
            unlinkSync(imagePath);
        }

        return uploadImage;
    }

    async getPhotos(userId: number) {
        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
        }

        return this.prisma.profilePhoto.findMany({
            where: {
                profileId: profile.id,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }

    async getSavePost(userId: number) {
        const profile = await this.getProfile(userId);
        if (!profile){
            throw new NotFoundException("Profile not found");
        }

        return this.prisma.savedPost.findMany({
            where: {
                profileId: profile.id,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }


    async uploadPhoto(userId: number, imageUrl: string) {
        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
        }

        return this.prisma.profilePhoto.create({
            data: {
                profileId: profile.id,
                imageUrl,
            },
        });
    }

    public async removeBio (userId: number) {
        const profile = await this.getProfile(userId);
        if(!profile)
            throw new NotFoundException("Profile not found");

        await this.prisma.profile.update({
            where: {userId},
            data: {
                bio: null,
            }
        });

        return {
            message: 'Bio delete successfully',
        }
    }

    public async removeImgae(userId: number){
        const user = await this.getProfile(userId);
        if (!user)
            throw new NotFoundException("user not found");

        if (user.avatarUrl === DEFAULT_AVATAR_IMAGE)
            throw new NotFoundException("image not found");

        const imagePath = join(process.cwd(), `${IMAGE_PATH_USERS}${user.avatarUrl}`);
        unlinkSync(imagePath);

        await this.prisma.profile.update({
            where: {userId},
            data: {
                avatarUrl: DEFAULT_AVATAR_IMAGE,
            },
            select:{
                userId: true,
                avatarUrl: true,
            },
        });

        return {
            message: 'Image delete successfully',
        }
    }

    public async removeCoverImgae(userId: number){
        const user = await this.getProfile(userId);
        if (!user)
            throw new NotFoundException("user not found");

        if (user.coverUrl === DEFAULT_COVER_IMAGE)
            throw new NotFoundException("image not found");

        const imagePath = join(process.cwd(), `${IMAGE_PATH_COVER}${user.coverUrl}`);
        unlinkSync(imagePath);

        await this.prisma.profile.update({
            where: {userId},
            data: {
                coverUrl: DEFAULT_COVER_IMAGE,
            },
            select:{
                userId: true,
                coverUrl: true,
            },
        });

        return {
            message: 'Image delete successfully',
        }
    }

    // async updateEmail(userId: number | undefined, newEmail: string | undefined) {

    //     if (!Number.isInteger(userId) || !userId)
    //         throw new UnauthorizedException();
    //     if (!newEmail)
    //         throw new BadRequestException('Email is required');

    //     const profile = await this.getProfile(userId);

    //     if (!profile)
    //         throw new NotFoundException('Profile not found');

    //     const existingUser = await this.prisma.user.findUnique({where: { email: newEmail },});
    //     if (existingUser && existingUser.id !== userId)
    //         throw new ConflictException('Email already in use');

    //     const updatedUser = await this.prisma.user.update({
    //         where:{id: userId},
    //         data:{
    //             email: newEmail,
    //         },
    //         omit: {
    //             password: true,
    //         }
    //     });
    //     return {
    //         message: 'Email updated successfully',
    //         user: updatedUser,
    //     }
    // }

    // async changePassword(userId: number | undefined, currentPassword: string | undefined, newPassword: string | undefined, confirmPassword: string | undefined) {
        
    //     if (!Number.isInteger(userId) || !userId)
    //         throw new UnauthorizedException();

    //     if (newPassword != confirmPassword)
    //         throw new BadRequestException('Passwords do not match');


    //     const user = await this.prisma.user.findUnique({
    //         where: {id: userId},
    //         select:{
    //             id: true,
    //             password: true,
    //         }
    //     });
    //     if (!user)
    //         throw new NotFoundException('user not found');

    //     if (!newPassword || !currentPassword || !confirmPassword) {
    //         throw new BadRequestException('All password fields are required');
    //     }

    //     const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    //     if (!isCurrentPasswordValid)
    //         throw new UnauthorizedException('Current password is incorrect');

    //     const hashedPassword = await this.hashPassword(newPassword);

    //     const updateUser = await this.prisma.user.update({
    //         where:{id: userId},
    //         data:{
    //             password: hashedPassword,
    //         },
    //         omit:{
    //             password: true,
    //         },
    //     });
    //     return {
    //         message: 'Password updated successfully',
    //     };
    // }

    // async deleteUser(id: number){
    //     const profile = await this.getProfile(id);
    //     if (!profile)
    //         throw new NotFoundException('Profile not found');

    //     await this.prisma.profile.delete({where:{id}});  
        
    //     return {
    //         message: 'Profile delete successfully',
    //     }
    // }
    
}

