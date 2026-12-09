import { 
    Controller,
    Post,
    Get,
    Patch,
    Delete,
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
    Param,
    ParseIntPipe
} from '@nestjs/common';
import { ProfileService } from './profile.service.js';
import { ProfileAuthGuard } from './guards/porfile-Auth.guard.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { UpdateEmailDto } from './dto/update-email.dto.js';
import { UpdateBioDto } from './dto/update-bio.dto.js';
import { UpdateUsernameDto } from './dto/update-username.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import type { Express, Response } from 'express';

interface AuthenticateReqoust {
    user?: {
        id?: number;
        userId?: number;
        sub?: number;
        username: string;
        fullname: string;
        email: string;
        role: string;
    }
}

@Controller("api/profile")
export class ProfileController {

    constructor (
        private readonly profileService: ProfileService,
    ){}

    @Post("/me/internal")
    async createProfileInternal(
        @Body("userId") userId: number,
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

    @Get("users/:usreId")
    async getUserProfile(@Param("usreId", ParseIntPipe) userId: number) {

        // const user = await this.getuserdata(userId);
        const profile = await this.profileService.getProfile(userId);
        if (!profile)
            throw new NotFoundException("Profile not found");

        return {
            ...profile,
        }

    }

    @Get("/me")
    @UseGuards(ProfileAuthGuard)
    async getMyProfile(@Req() req: AuthenticateReqoust) {

        const userId = req.user?.id;
        if (!Number.isSafeInteger(userId) || !userId) {
            throw new UnauthorizedException();
        }
    
        const profile = await this.profileService.getProfile(userId);
        if (!profile)
            throw new NotFoundException("Profile not found");

        return {
            ...profile,
            fullname: req.user?.fullname,
            username: req.user?.username,
            email: req.user?.email,
            role: req.user?.role,
            userId: req.user?.userId,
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
    async getPublicPhotos(@Param("userId", ParseIntPipe) userId: number) {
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

    @Get("me/savePosts")
    @UseGuards(ProfileAuthGuard)
    async getSavePosts(@Req() req: AuthenticateReqoust) {
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException();
        }

        return this.profileService.getSavePost(userId);
    }


    @Delete('/me/bio')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileBio(@Req() req: AuthenticateReqoust){
        const userId = req.user?.id;
        if (!Number.isInteger(userId) || !userId)
            throw new UnauthorizedException();

        return this.profileService.removeBio(userId);
    }

    @Delete('/me/avatar')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileImage(@Req() req: AuthenticateReqoust){
        const userId = req.user?.id;
        if (!Number.isInteger(userId) || !userId)
            throw new UnauthorizedException();

        return this.profileService.removeImgae(userId);
    }

    @Delete('/me/cover')
    @UseGuards(ProfileAuthGuard)
    public async removeProfileCoverImage(@Req() req: AuthenticateReqoust){
        const userId = req.user?.id;
        if (!Number.isInteger(userId) || !userId)
            throw new UnauthorizedException();

        return this.profileService.removeCoverImgae(userId);
    }

    // @Patch('username')
    // @UseGuards(ProfileAuthGuard)
    // updateUsername(@Req() req:AuthenticateReqoust, @Body() body: UpdateUsernameDto) {
        
    //     return this.profileService.updateUsername(req.user?.id, body.username);
    // }

    // @Patch('email')
    // @UseGuards(ProfileAuthGuard)
    // updateEmail(@Req() req:AuthenticateReqoust, @Body() body: UpdateEmailDto) {

    //     return this.profileService.updateEmail(req.user?.id, body.email);
    // }

    // @Patch('password')
    // @UseGuards(ProfileAuthGuard)
    // changePassword(@Req() req:AuthenticateReqoust, @Body() body: ChangePasswordDto) {

    //     return this.profileService.changePassword(
    //         req.user?.id,
    //         body.currentPassword,
    //         body.newPassword,
    //         body.confirmPassword
    //     );
    // }

    // @Delete()
    // @UseGuards(ProfileAuthGuard)
    // deleteUser(@Req() req: AuthenticateReqoust){
    //     const userId = req.user?.id;

    //     if (!Number.isInteger(userId) || !userId)
    //         throw new UnauthorizedException();

    //     return this.profileService.deleteUser(userId);

    // }

}


