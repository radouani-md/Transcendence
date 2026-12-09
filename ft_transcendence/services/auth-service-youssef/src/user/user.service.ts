import { BadRequestException, UnauthorizedException, Injectable, NotFoundException, } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { JWTPayloadType, AccessTokenType } from '../utils/type.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { Role } from '../generated/prisma/enums.js';
@Injectable()
export class UserService {

    constructor (
            private readonly prisma : PrismaService,
            private readonly jwtService: JwtService,
        ){}

    public async getPublicUsers(userId: number){
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                fullname: true,
                username: true,
                role: true,
            },
        });

        if (!user) {
            throw new NotFoundException("User not found");
        }

        return user;
    }

    public async register(registerDto: RegisterDto): Promise<AccessTokenType> {
        const { email, password, username, role, fullname } = registerDto;

        const userFromDB = await this.prisma.user.findUnique({
            where: { email },
        });

        if (userFromDB)
            throw new BadRequestException("user already exist");

        const hashedPassword = await this.hashPassword(password);

        const newUser = await this.prisma.user.create({
            data: {
                email,
                username,
                fullname,
                password: hashedPassword,
                role: role ?? Role.FAN,
            },
        });

        const response = await fetch(
            `${process.env.PROFILE_SERVICE_URL}/api/profile/me/internal`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-key": process.env.INTERNAL_API_KEY!,
                },
                body: JSON.stringify({
                    userId: newUser.id,
                }),
            },
        );

        if (!response.ok) {
            console.error("Profile status:", response.status);
            console.error("Profile error:", await response.text());

            throw new Error("Failed to create user profile");
        }

        const payload: JWTPayloadType = {
            id: newUser.id,
            role: newUser.role,
        };
        const accessToken = await this.genretJWT(payload);

        return { accessToken };
    }

    public async getCurentUser(id : number) {
        
        const user = await this.prisma.user.findUnique({where: { id } });
        if (!user)
            throw new NotFoundException("user not found");
        return user;
    }


    public async Login(loginDto : LoginDto) : Promise<AccessTokenType> { 
        const { email, password} = loginDto;

        const user = await this.prisma.user.findUnique({where:{email}});
        if (!user)
            throw new UnauthorizedException("Invalid email or password");

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch)
            throw new UnauthorizedException("Invalid email or password");
        
        const payload: JWTPayloadType =  { id: user.id, role: user.role};
        const accessToken = await  this.genretJWT(payload);

        return {accessToken};
    }

    

    


public async update(id: number, updateUserDto: UpdateUserDto) {
  const { password, username } = updateUserDto;

  const user = await this.prisma.user.findUnique({ where: { id },});

  if (!user) {
    throw new NotFoundException('User not found');
  }

  const updatedUser = await this.prisma.user.update({
    where: { id },
    data: {
      ...(username !== undefined && { username }),
      ...(password !== undefined && { password: await this.hashPassword(password),}),
    },
    select: {
      id: true,
      username: true,
      fullname: true,
      email: true,
      userType: true,
    },
  });

  return updatedUser;
}


    private genretJWT(payload: JWTPayloadType) : Promise<string> {
        return this.jwtService.signAsync(payload);
    }

    private async hashPassword(password: string) {
        const salt = await bcrypt.genSalt(10);
        return bcrypt.hash(password, salt);
    }
    public getAll(){
        return "ok";
    }
}