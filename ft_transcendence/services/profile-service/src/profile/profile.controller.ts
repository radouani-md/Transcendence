import { 
    Controller,
    Post,
    Get,
    Patch,
    Delete,
    ParseIntPipe,
    Body, 
    Req,
    Headers,
    UnauthorizedException,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    BadGatewayException,
    BadRequestException,
    NotFoundException,
    Param
} from '@nestjs/common';
import { ProfileService } from './profile.service.js';
import { ProfileAuthGuard } from './guards/porfile-Auth.guard.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { UpdateBioDto } from './dto/update-bio.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import type { Express, Response } from 'express';

// add chatgpt
import { ParseUUIDPipe } from "@nestjs/common";
//

interface AuthenticateReqoust {
  user?: {
    id: string;
    username: string;
    fullName: string;
    email: string;
    role: string;
  };
}

@Controller("api/profile")
export class ProfileController {

    constructor (
        private readonly profileService: ProfileService,
    ){}

    @Post("/me/internal")
    async createProfileInternal(
        @Body("userId") userId: string,
        @Headers("x-internal-key") key: string,
        ) {
        if (
            !process.env.INTERNAL_API_KEY ||
            key !== process.env.INTERNAL_API_KEY
        ) {
            throw new UnauthorizedException();
        }

        return this.profileService.createProfile(userId);
    }

    @Post("follow/:userId")
    @UseGuards(ProfileAuthGuard)
    async AddFollow(
        @Param("userId") followingId: string,
        @Req() req: AuthenticateReqoust
    ) {

        const followerId = req.user?.id;

        if (!followerId)
            throw new UnauthorizedException();

        return this.profileService.addFollow(
            followerId,
            followingId
        );
    }

    @Get("follow/:userId")
    @UseGuards(ProfileAuthGuard)
    async GetFollow(
        @Param("userId") followingId: string,
        @Req() req: AuthenticateReqoust
    ) {

        const followerId = req.user?.id;

        if (!followerId)
            throw new UnauthorizedException();

        return this.profileService.getFollow(
            followerId,
            followingId
        );
    }

    @Get("/followers/:userId")
    @UseGuards(ProfileAuthGuard)
    async GetFollowers(
        @Param("userId") frindeId: string,
        @Req() req: AuthenticateReqoust,
    ) {
        let UserId;
        if (frindeId != null) {
            UserId = frindeId; 
        } else {
            UserId = req.user?.id; 
        }
        if (!UserId)
            throw new UnauthorizedException();          


        return this.profileService.getFollowers(UserId);
    }

    @Get("/following/:userId")
    @UseGuards(ProfileAuthGuard)
    async GetFollowing(
        @Param("userId") frindeId: string,
        @Req() req: AuthenticateReqoust,
    ) {
        let UserId;
        if (frindeId != null) {
            UserId = frindeId; 
        } else {
            UserId = req.user?.id; 
        }
        if (!UserId)
            throw new UnauthorizedException();          


        return this.profileService.getFollowing(UserId);
    }

    @Get("/me/follow/count")
    @UseGuards(ProfileAuthGuard)
    async GetMyFollowCount(
        @Req() req: AuthenticateReqoust,
    ) {
        const UserId = req.user?.id; 
        if (!UserId)
            throw new UnauthorizedException();

        return this.profileService.getFollowCount(UserId);
    }

    @Get("follow/count/:userId")
    @UseGuards(ProfileAuthGuard)
    async GetFollowCount(
        @Param("userId") UserId: string,
    ) {
        if (!UserId)
            throw new UnauthorizedException();

        return this.profileService.getFollowCount(UserId);
    }

    @Delete("follow/:userId")
    @UseGuards(ProfileAuthGuard)
    async removeFollow(@Param("userId") followingId: string, @Req() req: AuthenticateReqoust) {
        const followerId = req.user?.id; 
        if (!followerId)
            throw new UnauthorizedException();
        
        return await this.profileService.removeFollow(followerId, followingId);
    }

    @Get("users/:usreId")
    async getUserProfile(@Param("usreId", ParseUUIDPipe) userId: string) {

        // const user = await this.getuserdata(userId);
        const profile = await this.profileService.getProfile(userId);
        if (!profile)
            throw new NotFoundException("Profile not found");

        return profile;

    }
    
    @Get("/me")
    @UseGuards(ProfileAuthGuard)
    async getMyProfile(@Req() req: AuthenticateReqoust) {

        const userId = req.user?.id;
        // if (!Number.isSafeInteger(userId) || !userId) {
        //     throw new UnauthorizedException();
        // }

        if (!userId) {
            throw new UnauthorizedException();
        }
    
        const profile = await this.profileService.getProfile(userId);
        if (!profile)
            throw new NotFoundException("Profile not found");

        return {
            ...profile,
            fullName: req.user?.fullName,
            username: req.user?.username,
            email: req.user?.email,
            role: req.user?.role,
            userId: req.user?.id,
        }
    }

    @Patch('/me/bio')
    @UseGuards(ProfileAuthGuard)
    updateBio(@Req() req:AuthenticateReqoust, @Body() body: UpdateBioDto) {

        return this.profileService.updateBio(req.user?.id, body.bio);
    }


    @Patch('me/avatar')
    @UseGuards(ProfileAuthGuard)
    @UseInterceptors(
    FileInterceptor('file', {
        storage: diskStorage({
        destination: './images/users',
        filename: (req, file, cb) => {
            const prefix = `${Date.now()}-${Math.round(Math.random() * 1000000)}`;
            const extension = file.originalname.split('.').pop();
            cb(null, `${prefix}.${extension}`);
        },
        }),
        fileFilter: (req, file, cb) => {
        if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new BadRequestException('Unsupported image format'), false);
        }
        },
        limits: { fileSize: 10 * 1024 * 1024 },
    }),
    )
    public uploadProfileImage(
        @UploadedFile() file: Express.Multer.File,
        @Req() req: AuthenticateReqoust,
        ) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }
        if (!file) {
            throw new BadRequestException('No image provided');
        }

        return this.profileService.setProfileImage(userId, file.filename);
    } 

    @Patch('/me/cover')
    @UseGuards(ProfileAuthGuard)
    @UseInterceptors(
    FileInterceptor('file', {
        storage: diskStorage({
        destination: './images/cover',
        filename: (req, file, cb) => {
            const prefix = `${Date.now()}-${Math.round(Math.random() * 1000000)}`;
            const extension = file.originalname.split('.').pop();
            cb(null, `${prefix}.${extension}`);
        },
        }),
        fileFilter: (req, file, cb) => {
        if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new BadRequestException('Unsupported image format'), false);
        }
        },
        limits: { fileSize: 10 * 1024 * 1024 },
    }),
    )
    public uploadProfileCoverImage(
        @UploadedFile() file: Express.Multer.File,
        @Req() req: AuthenticateReqoust,
        ) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }
        if (!file) {
            throw new BadRequestException('No image provided');
        }

        return this.profileService.setProfileCoverImage(userId, file.filename);
    }

    @Get("users/:userId/photos")
    async getPublicPhotos(@Param("userId", ParseUUIDPipe) userId: string) {
        return this.profileService.getPhotos(userId);
    }


    @Post("/me/photos")
    @UseGuards(ProfileAuthGuard)
    @UseInterceptors(
    FileInterceptor("file", {
        storage: diskStorage({
        destination: "./images/photos",
        filename: (req, file, cb) => {
            const name = `${Date.now()}-${Math.round(Math.random() * 1000000)}`;
            const extension = file.originalname.split(".").pop();

            cb(null, `${name}.${extension}`);
        },
        }),
        fileFilter: (req, file, cb) => {
        if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new BadRequestException("Unsupported image format"), false);
        }
        },
        limits: {
        fileSize: 10 * 1024 * 1024,
        },
    }),
    )
    async uploadPhoto(
            @UploadedFile() file: Express.Multer.File,
            @Req() req: AuthenticateReqoust,
        ) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }

        if (!file) {
            throw new BadRequestException("No image provided");
        }

        return this.profileService.uploadPhoto(userId, file.filename);
    }


    @Get("/me/photos")
    @UseGuards(ProfileAuthGuard)
    async getPhotos(@Req() req: AuthenticateReqoust) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }

        return this.profileService.getPhotos(userId);
    }

    @Delete("/me/photo/:photoId")
    @UseGuards(ProfileAuthGuard)
    async removePhoto(@Param("photoId", ParseIntPipe) photoId: number, @Req() req: AuthenticateReqoust) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }

        if (!photoId) {
            throw new UnauthorizedException();
        }

        return this.profileService.removePhoto(photoId, userId)

    }


    @Delete('/me/bio')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileBio(@Req() req: AuthenticateReqoust){
        const userId = req.user?.id;
        if (!userId)
            throw new UnauthorizedException();

        return this.profileService.removeBio(userId);
    }

    @Delete('/me/avatar')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileImage(@Req() req: AuthenticateReqoust){
        const userId = req.user?.id;
        if (!userId)
            throw new UnauthorizedException();

        return this.profileService.removeImgae(userId);
    }

    @Delete('/me/cover')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileCoverImage(@Req() req: AuthenticateReqoust){
        const userId = req.user?.id;
        if (!userId)
            throw new UnauthorizedException();

        return this.profileService.removeCoverImgae(userId);
    }

    // @Delete('/me/photo')
    // @UseGuards(ProfileAuthGuard)
    // public async removeProfilePhoto(@Req() req: AuthenticateReqoust){
    //     const userId = req.user?.id;
    //     if (!Number.isInteger(userId) || !userId)
    //         throw new UnauthorizedException();

    //     return this.profileService.removePhoto(userId);
    // }

    @Delete('/me/delete')
    @UseGuards(ProfileAuthGuard)
    deleteUser(@Req() req: AuthenticateReqoust){
        const userId = req.user?.id;

        if (!userId)
            throw new UnauthorizedException();

        return this.profileService.deleteUser(userId);

    }

}


