import { BadRequestException, UnsupportedMediaTypeException, BadGatewayException ,ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcryptjs'; 
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { join } from 'node:path';
import { unlink } from 'node:fs/promises';
import { DEFAULT_AVATAR_IMAGE,
    DEFAULT_COVER_IMAGE,
    IMAGE_PATH_USERS,
    IMAGE_PATH_COVER,
    IMAGE_PATH_PHOTO,
 } from '../constants/constants.js';
 import { fileTypeFromFile } from 'file-type';

import { rename, mkdir } from "node:fs/promises";//add youssef
import { randomUUID } from "node:crypto"; //add youssef

@Injectable()
export class ProfileService {
    constructor (
        private readonly prisma : PrismaService,
    ){}

    // create Profile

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

    // get profile


    async getProfile(userId : string) {
        return this.prisma.profile.findUnique({
            where: {userId}
        });
    }

    // Bio profile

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


    // Follow  profile

    async addFollow(followerId: string, followingId: string) {

        const profileFollower = await this.getProfile(followerId);
        const profileFollowing = await this.getProfile(followingId);

        if (!profileFollower || !profileFollowing) {
            throw new NotFoundException("Profile not found");
        }

        if (followerId === followingId) {
            throw new BadRequestException("You cannot follow yourself");
        }

        return this.prisma.follow.upsert({
            where: {
                followerId_followingId: {
                    followerId: profileFollower.id,
                    followingId: profileFollowing.id,
                },
            },
            update: {},
            create: {
                followerId: profileFollower.id,
                followingId: profileFollowing.id,
            },
        });
    }

    async getFollow(followerId: string, followingId: string) {

        const profileFollower = await this.getProfile(followerId);
        const profileFollowing = await this.getProfile(followingId);

        if (!profileFollower || !profileFollowing) {
            throw new NotFoundException("Profile not found");
        }

        if (followerId === followingId) {
            throw new BadRequestException("You cannot follow yourself");
        }

        const follow = await this.prisma.follow.findUnique({
            where: {
                followerId_followingId: {
                    followerId: profileFollower.id,
                    followingId: profileFollowing.id,
                },
            },
        });

        return {
            isFollowing: follow !== null
        };
    }

    async getFollowCount(userId: string) {

        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
        }

        const followers = await this.prisma.follow.count({
            where: {
                followingId: profile.id,
            },
        });

        const following = await this.prisma.follow.count({
            where: {
                followerId: profile.id,
            },
        });

        return {
            followers,
            following,
        };
    }

    async getFollowers(token: string, userId: string) {
        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
        }

        // 1. Get follow relationships
        const follows = await this.prisma.follow.findMany({
            where: {
            followingId: profile.id,
            },
            select: {
            followerId: true,
            },
        });

        // 2. Extract profile IDs
        const followerIds = follows.map(
            (follow) => follow.followerId
        );

        // 3. Get follower profiles
        const profiles = await this.prisma.profile.findMany({
            where: {
            id: {
                in: followerIds,
            },
            },
            select: {
            userId: true,
            avatarUrl: true,
            },
        });

        if (profiles.length === 0) {
            return [];
        }

        // 4. Extract Auth user IDs
        const userIds = profiles.map(
            (profile) => profile.userId
        );

        // 5. Fetch users from Auth Service
        const users = await this.fetchUsersInBatches(token ,userIds);

        // 6. Create lookup Map
        const usersMap = new Map(
            users.map((user) => [user.id, user])
        );

        // 7. Merge Auth and Profile data
        return profiles.flatMap((profile) => {
            const user = usersMap.get(profile.userId);

            if (!user) return [];

            return [{
            userId: profile.userId,
            fullName: user.fullName,
            username: user.username,
            avatarUrl: profile.avatarUrl,
            }];
        });
    }


   async getFollowing(token: string, userId: string) {
        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
        }

        // 1. Get follow relationships
        const follows = await this.prisma.follow.findMany({
            where: {
                followerId: profile.id,
            },
            select: {
                followingId: true,
            },
        });

        // 2. Extract profile IDs
        const followingIds = follows.map(
            (follow) => follow.followingId
        );

        // 3. Get following profiles
        const profiles = await this.prisma.profile.findMany({
            where: {
            id: {
                in: followingIds,
            },
            },
            select: {
                userId: true,
                avatarUrl: true,
            },
        });

        if (profiles.length === 0) {
            return [];
        }

        // 4. Extract Auth user IDs
        const userIds = profiles.map(
            (profile) => profile.userId
        );

        // 5. Fetch users from Auth Service
        
        const users = await this.fetchUsersInBatches(token,userIds);

        // 6. Create lookup Map
        const usersMap = new Map(
            users.map((user) => [user.id, user])
        );

        // 7. Merge Auth and Profile data
        return profiles.flatMap((profile) => {
            const user = usersMap.get(profile.userId);

            if (!user) return [];

            return [{
                userId: profile.userId,
                fullName: user.fullName,
                username: user.username,
                avatarUrl: profile.avatarUrl,
            }];
        });
    }

    private async fetchUsersInBatches(token: string | undefined, userIds: string[]) {
        const users: {
            id: string;
            fullName: string;
            username: string;
        }[] = [];

        for (let i = 0; i < userIds.length; i += 100) {
            const batch = userIds.slice(i, i + 100);

            const response = await fetch(
                "http://auth-service-hajar:3000/auth/internal/users/batch",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ userIds: batch }),
                    signal: AbortSignal.timeout(5000),
                }
            );

            if (!response.ok) {
                throw new BadGatewayException(
                    "Failed to fetch users from Auth Service"
                );
            }
            const data = await response.json();

            users.push(...data);
        }

        return users;
    }


    async removeFollow(followerId: string, followingId: string) {
        const profileFollower = await this.getProfile(followerId);
        const profileFollowing = await this.getProfile(followingId);

        if (!profileFollower || !profileFollowing) {
            throw new NotFoundException("Profile not found");
        }

        await this.prisma.follow.deleteMany({
            where: {
                followerId: profileFollower?.id,
                followingId: profileFollowing?.id,
            },
        });
    }




    // avatar

    private async validateImage( //add youssef
        file: Express.Multer.File,
        directory: string,
    ) {
        try {
            const type = await fileTypeFromFile(file.path);

            if (!type || !["jpg", "png", "webp"].includes(type.ext)) {
                throw new UnsupportedMediaTypeException("Invalid image");
            }

            const filename = `${randomUUID()}.${type.ext}`;

            await mkdir(directory, { recursive: true });
            await rename(file.path, join(directory, filename));

            return filename;
        } finally {
            await this.removeFile(file.path);
        }
    }

    public async setProfileAvatar(userId: string, file: Express.Multer.File){
        const user = await this.getProfile(userId);

        if (!user )
            throw new NotFoundException("user not found");

        const filename = await this.validateImage(file, IMAGE_PATH_USERS);

        const oldAvatar = user.avatarUrl;

        const uploadImage = await this.prisma.profile.update({
            where: { userId: userId },
            data: {
                avatarUrl: filename,
            }
        });

        if (oldAvatar !== DEFAULT_AVATAR_IMAGE){
            const imagePath = join(process.cwd(), `${IMAGE_PATH_USERS}${user.avatarUrl}`);
            await this.removeFile(imagePath);
        }

        return uploadImage;
    }

    public async removeAvatar(userId: string){
        const user = await this.getProfile(userId);
        if (!user)
            throw new NotFoundException("user not found");

        if (user.avatarUrl === DEFAULT_AVATAR_IMAGE)
            throw new NotFoundException("image not found");

        const imagePath = join(process.cwd(), `${IMAGE_PATH_USERS}${user.avatarUrl}`);
        await this.removeFile(imagePath);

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

    // Cover

    public async setProfileCoverImage(userId: string, file: Express.Multer.File){

        const profile = await this.getProfile(userId);

        if (!profile)
            throw new NotFoundException("profile not found");

        const filename = await this.validateImage(file, IMAGE_PATH_COVER);

        const oldCover =  profile.coverUrl;

        const uploadImage = await this.prisma.profile.update({
            where: { userId: userId },
            data: {
                coverUrl: filename,
            }
        });

        if (oldCover !== DEFAULT_COVER_IMAGE) {
            const imagePath = join(process.cwd(), `${IMAGE_PATH_COVER}${profile.coverUrl}`);
            await this.removeFile(imagePath);
        }

        return uploadImage;
    }

    public async removeCoverImgae(userId: string){
        const user = await this.getProfile(userId);
        if (!user)
            throw new NotFoundException("user not found");

        if (user.coverUrl === DEFAULT_COVER_IMAGE)
            throw new NotFoundException("image not found");

        const imagePath = join(process.cwd(), `${IMAGE_PATH_COVER}${user.coverUrl}`);
        await this.removeFile(imagePath);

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

    // Photo FAN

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

    async uploadPhoto(userId: string,  file: Express.Multer.File) {
        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
        }

        const filename = await this.validateImage(file, IMAGE_PATH_PHOTO);

        return this.prisma.profilePhoto.create({
            data: {
                profileId: profile.id,
                imageUrl: filename,
            },
        });
    }


    async removePhoto(photoId: number, userId: string) {
        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
        }

        const photo = await this.prisma.profilePhoto.findUnique({
            where: {
                id: photoId,
                profileId: profile.id,
            },
        });

        if (!photo) {
            throw new NotFoundException("Photo not found");
        }

        const imagePath = join(process.cwd(), `${IMAGE_PATH_PHOTO}${photo.imageUrl}`);
        await this.removeFile(imagePath);

        return this.prisma.profilePhoto.delete({
            where: {
                id: photo.id,
            },
        });
    }

    // Delete Profile


    async deleteProfile(userId: string) {
        const profile = await this.getProfile(userId);

        if (!profile) {
            return {
                message: "Profile already deleted",
            };
        }
       
        if (profile.coverUrl !== DEFAULT_COVER_IMAGE) {
            const CoverPath = join(process.cwd(), `${IMAGE_PATH_COVER}${profile.coverUrl}`);
            await this.removeFile(CoverPath);
        }

        if (profile.avatarUrl !== DEFAULT_AVATAR_IMAGE) {
            const avatarPath = join(process.cwd(), `${IMAGE_PATH_USERS}${profile.avatarUrl}`);
            await this.removeFile(avatarPath);

        }

        const rsponse = await this.getPhotos(userId);

        await Promise.all(
            rsponse.map((photo) => (
                this.removeFile(join(process.cwd(), `${IMAGE_PATH_PHOTO}${photo.imageUrl}`))
            ))
        );
        

        await this.prisma.profile.delete({
            where: { id: profile.id },
        });
        
        return {
            message: "Profile deleted successfully",
        };
    }

    private async removeFile(filePath: string) {
        try {
            await unlink(filePath);
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
                throw error;
            }
        }
    }
    
}

