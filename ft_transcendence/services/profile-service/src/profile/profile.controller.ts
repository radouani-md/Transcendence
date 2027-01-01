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
import type { Express, Response, Request } from 'express';
import { ParseUUIDPipe } from "@nestjs/common";


interface AuthenticatedRequest extends Request {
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

    // Create Profile

    @Post("/me/internal")
    // @UseGuards(ProfileAuthGuard)
    async createProfileInternal(
        @Body("userId", ParseUUIDPipe) userId: string,
        @Headers("x-internal-key") key: string,
        ) {
        if (!process.env.INTERNAL_API_KEY ||
            key !== process.env.INTERNAL_API_KEY) {

            throw new UnauthorizedException();
        }

        return this.profileService.createProfile(userId);
    }

    // get Profile

    @Get("/me")
    @UseGuards(ProfileAuthGuard)
    async getMyProfile(@Req() req: AuthenticatedRequest) {

        const userId = req.user?.id;
        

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

    @Get("users/:userId")
    @UseGuards(ProfileAuthGuard)
    async getUserProfile(@Param("userId", ParseUUIDPipe) userId: string) {

        // const user = await this.getuserdata(userId);
        const profile = await this.profileService.getProfile(userId);
        if (!profile)
            throw new NotFoundException("Profile not found");

        return profile;

    }


    // Bio Profile 

    @Patch('/me/bio')
    @UseGuards(ProfileAuthGuard)
    updateBio(@Req() req:AuthenticatedRequest, @Body() body: UpdateBioDto) {

        return this.profileService.updateBio(req.user?.id, body.bio);
    }


    @Delete('/me/bio')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileBio(@Req() req: AuthenticatedRequest){
        const userId = req.user?.id;
        if (!userId)
            throw new UnauthorizedException();

        return this.profileService.removeBio(userId);
    }


    // Follow profile

    @Post("follow/:userId")
    @UseGuards(ProfileAuthGuard)
    async AddFollow(
        @Param("userId", ParseUUIDPipe) followingId: string,
        @Req() req: AuthenticatedRequest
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
    async getFollow(
        @Param("userId", ParseUUIDPipe) followingId: string,
        @Req() req: AuthenticatedRequest
    ) {

        const followerId = req.user?.id;

        if (!followerId)
            throw new UnauthorizedException();

        return this.profileService.getFollow(
            followerId,
            followingId
        );
    }


    @Get("/me/follow/count")
    @UseGuards(ProfileAuthGuard)
    async GetMyFollowCount(
        @Req() req: AuthenticatedRequest,
    ) {
        const UserId = req.user?.id; 
        if (!UserId)
            throw new UnauthorizedException();

        return this.profileService.getFollowCount(UserId);
    }

    @Get("follow/count/:userId")
    @UseGuards(ProfileAuthGuard)
    async GetFollowCount(
        @Param("userId", ParseUUIDPipe) userId: string,
    ) {

        return this.profileService.getFollowCount(userId);
    }

    @Get("/followers/:userId")
    @UseGuards(ProfileAuthGuard)
    async getFollowers(
        @Param("userId") friendId: string,
        @Req() req: AuthenticatedRequest,
    ) {
        let UserId;
        const token = req.headers.authorization?.split(" ")[1];
        if (friendId != null) {
            UserId = friendId; 
        } else {
            UserId = req.user?.id; 
        }
        if (!UserId  || !token)
            throw new UnauthorizedException();          


        return this.profileService.getFollowers(token,UserId);
    }

    @Get("/following/:userId")
    @UseGuards(ProfileAuthGuard)
    async getFollowing(
        @Param("userId") friendId: string,
        @Req() req: AuthenticatedRequest,
    ) {
        let UserId;
        const token = req.headers.authorization?.split(" ")[1];
        if (friendId != null) {
            UserId = friendId; 
        } else {
            UserId = req.user?.id; 
        }
        if (!UserId  || !token)
            throw new UnauthorizedException();          


        return this.profileService.getFollowing(token,UserId);
    }

    @Delete("follow/:userId")
    @UseGuards(ProfileAuthGuard)
    async removeFollow(@Param("userId", ParseUUIDPipe) followingId: string, @Req() req: AuthenticatedRequest) {
        const followerId = req.user?.id; 
        if (!followerId)
            throw new UnauthorizedException();
        
        return await this.profileService.removeFollow(followerId, followingId);
    }    

    // Avatar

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
    public uploadProfileAvatar(
        @UploadedFile() file: Express.Multer.File,
        @Req() req: AuthenticatedRequest,
        ) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }
        if (!file) {
            throw new BadRequestException('No image provided');
        }

        return this.profileService.setProfileAvatar(userId, file);
    } 

    @Delete('/me/avatar')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileAvatar(@Req() req: AuthenticatedRequest){
        const userId = req.user?.id;
        if (!userId)
            throw new UnauthorizedException();

        return this.profileService.removeAvatar(userId);
    }

    // Cover 

    @Patch('/me/cover')
    @UseGuards(ProfileAuthGuard)
    @UseInterceptors(
    FileInterceptor('file', {
        storage: diskStorage({
        destination: './images/cover',
        filename: (req, file, cb) => {
            const name = `${Date.now()}-${Math.round(Math.random() * 1000000)}`;
            const extension = file.originalname.split('.').pop();
            cb(null, `${name}.${extension}`);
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
        @Req() req: AuthenticatedRequest,
        ) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }
        if (!file) {
            throw new BadRequestException('No image provided');
        }

        return this.profileService.setProfileCoverImage(userId, file);
    }

    @Delete('/me/cover')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileCoverImage(@Req() req: AuthenticatedRequest){
        const userId = req.user?.id;
        if (!userId)
            throw new UnauthorizedException();

        return this.profileService.removeCoverImgae(userId);
    }


    // Photo FAN

    @Get("users/:userId/photos")
    @UseGuards(ProfileAuthGuard)
    async getPublicPhotos(@Param("userId", ParseUUIDPipe) userId: string) {
        return this.profileService.getPhotos(userId);
    }

    @Get("/me/photos")
    @UseGuards(ProfileAuthGuard)
    async getPhotos(@Req() req: AuthenticatedRequest) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }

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
            @Req() req: AuthenticatedRequest,
        ) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }

        if (!file) {
            throw new BadRequestException("No image provided");
        }

        return this.profileService.uploadPhoto(userId, file);
    }

    @Delete("/me/photo/:photoId")
    @UseGuards(ProfileAuthGuard)
    async removePhoto(@Param("photoId", ParseIntPipe) photoId: number, @Req() req: AuthenticatedRequest) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }

        if (!photoId) {
            throw new BadRequestException();
        }
        return this.profileService.removePhoto(photoId, userId)

    }

    // Delete Profile

    @Delete('/me/delete')
    @UseGuards(ProfileAuthGuard)
    deleteProfile(@Req() req: AuthenticatedRequest){
        const userId = req.user?.id;

        if (!userId)
            throw new UnauthorizedException();

        return this.profileService.deleteProfile(userId);

    }

}


