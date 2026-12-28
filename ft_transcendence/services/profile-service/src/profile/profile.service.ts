import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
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
            unlink(imagePath);
        }

        return uploadImage;
    }






    // async addFollow(FollowersId : string, FollowingId : string) {
    //     const profileFollowing = await this.getProfile(FollowingId);
    //     const profileFollowers = await this.getProfile(FollowersId);

    //     if (FollowersId === FollowingId) {
    //         throw new BadRequestException(
    //             "You cannot follow yourself"
    //         );
    //     }

    //     if (!profileFollowing || !profileFollowers) {
    //         throw new NotFoundException("Profile not found");
    //     }
    //     return this.prisma.follow.create({
    //         data: {
    //             followerId: profileFollowers?.id,
    //             followingId: profileFollowing?.id,
    //         },
    //     });
    // }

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

    async getFollowers(userId: string) {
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
        const response = await fetch(
            `http://auth-service-hajar:3000/auth/internal/users/batch`,
            {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ userIds }),
            signal: AbortSignal.timeout(5000),
            }
        );

        if (!response.ok) {
            throw new Error("Failed to fetch users from Auth Service");
        }

        const users: {
            id: string;
            fullName: string;
            username: string;
        }[] = await response.json();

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

   async getFollowing(userId: string) {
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
        const response = await fetch(
            `http://auth-service-hajar:3000/auth/internal/users/batch`,
            {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ userIds }),
            signal: AbortSignal.timeout(5000),
            }
        );

        if (!response.ok) {
            throw new Error("Failed to fetch users from Auth Service");
        }

        const users: {
            id: string;
            fullName: string;
            username: string;
        }[] = await response.json();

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
        unlink(imagePath);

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
            unlink(imagePath);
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
        unlink(imagePath);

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
        unlink(imagePath);

        return this.prisma.profilePhoto.delete({
            where: {
                id: photo.id,
            },
        });
    }

    // Delete Accont
    private async removeFile(filePath: string) {
        try {
            await unlink(filePath);
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
                throw error;
            }
        }
    }

    async deleteProfile(userId: string) {
        const profile = await this.getProfile(userId);

        if (!profile) {
            throw new NotFoundException("Profile not found");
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
            message: "Account deleted successfully",
        };
    }
    
}

