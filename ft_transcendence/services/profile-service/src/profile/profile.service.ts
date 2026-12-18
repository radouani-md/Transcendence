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



    async createProfile(userId: string) {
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

    async getProfile(userId : string) {
        return this.prisma.profile.findUnique({
            where: {userId}
        });
    }

    

    async updateBio(userId: string | undefined, newBio: string | undefined) {

        if (!userId)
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

    public async setProfileImage(userId: string, newProfileImage: string){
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


    public async setProfileCoverImage(userId: string, newProfileConverImage: string){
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

    async getPhotos(userId: string) {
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

    async getSavePost(userId: string) {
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


    async uploadPhoto(userId: string, imageUrl: string) {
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

    public async removeBio (userId: string) {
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

    public async removeImgae(userId: string){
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

    public async removeCoverImgae(userId: string){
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

<<<<<<< HEAD
    async deleteUser(userId: string) {
=======
    // async removePhoto(userId:number){
    //     const profile = await this.getProfile(userId);

    //     if (!profile) {
    //         throw new NotFoundException("Profile not found");
    //     }
    // }

    async deleteUser(userId: number) {
>>>>>>> b6decdf0 (feat: I made some changes to the profile and settings pages on the frontend)
        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
        }

        const authUrl = process.env.AUTH_SERVICE_URL;
        const internalKey = process.env.INTERNAL_API_KEY;

        if (!authUrl || !internalKey) {
            throw new Error("Internal service configuration missing");
        }

        await this.prisma.profile.delete({
            where: { id: profile.id },
        });

        const response = await fetch(
            `${authUrl}/auth/delete/${userId}`,
            {
                method: "DELETE",
                headers: {
                    "x-internal-key": internalKey,
                },
            },
        );

        if (!response.ok) {
            throw new Error(
                `Auth Service delete failed: ${response.status}`
            );
        }

        return {
            message: "Account deleted successfully",
        };
    }
    
}

