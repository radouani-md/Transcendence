import { BadGatewayException, BadRequestException, ForbiddenException, Injectable, NotFoundException, UnsupportedMediaTypeException } from "@nestjs/common";
import { PostDto, UpdatePostDto } from "./dtos/post.dto.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { MediaType } from "../generated/prisma/enums.js";
import { join } from 'node:path';
import { fileTypeFromFile } from "file-type";
import { unlink } from 'node:fs/promises';
import { unlinkSync } from "node:fs";

type UserInfo = {
    id: string;
    username: string;
    fullName: string;
};

@Injectable()
export class PostService {

    constructor(private readonly prisma: PrismaService) { }

    private async getUsersByIds(userIds: string[]) {

        if (userIds.length === 0)
            return [];

        const url = "http://auth-service-hajar:3000/auth/users/batch";

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userIds })
        });

        if (!response.ok)
            throw new BadGatewayException("Failed to retrieve users");

        const users = await response.json();

        return users;
    }

    public async sharePost(postDto: PostDto, userId: string, file: Express.Multer.File) {
        const allowedMimeTypes = [
            'image/png',
            'image/jpeg',
            'image/webp',
            'video/mp4',
            'video/webm',
        ];

        const { content } = postDto;
        try {
            const fileBinary = await fileTypeFromFile(file.path);

            if (!fileBinary || !allowedMimeTypes.includes(fileBinary.mime)) {
                throw new UnsupportedMediaTypeException('Unknown file type');
            }
        }
        catch (error) {
            try {
                await unlink(file.path);
            } catch (deleteError) {
                console.error('Failed to delete file:', deleteError);
            }
            throw error;
        }

        let typeM: MediaType = file.mimetype.startsWith('video/')
            ? 'VIDEO'
            : 'IMAGE';

        const newPost = await this.prisma.post.create({
            data: {
                userId,
                content,
                media: {
                    create: {
                        url: file.path,
                        type: typeM,
                    },
                }
            },
            include: {
                media: true
            }
        })

        return ({ newPost });
    }

    public async updatePost(updatePostDto: UpdatePostDto, postId: number, userId: string, file: Express.Multer.File) {
        const { content } = updatePostDto;

        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            include: {
                media: true
            }
        })

        if (!post)
            throw new NotFoundException("The post deosn't exist");


        if (content === undefined && !file)
            throw new BadRequestException('Try to Provide text or media (file)');

        const oldMedia = post.media[0].url;

        const updatedPost = await this.prisma.post.update({
            where: {
                id: postId,
            },
            data: {
                ...(content !== undefined && { content }),
                ...(file && {
                    media: post.media[0]
                        ? {
                            update: {
                                where: {
                                    id: post.media[0].id
                                },
                                data: {
                                    url: file.path,
                                    type: file.mimetype.startsWith('video/') ? 'VIDEO' : 'IMAGE'
                                }
                            }
                        }
                        : {
                            create: {
                                url: file.path,
                                type: file.mimetype.startsWith('video/') ? 'VIDEO' : 'IMAGE',
                            },
                        }
                })
            },
            include: {
                media: true
            }

        })
        if (file && oldMedia) {
            try {
                const imagePath = join(process.cwd(), `./${oldMedia}`)
                unlinkSync(imagePath);
            } catch {
                throw new BadRequestException('<Custom>: The file is already removed from server')
            }
        }

        return ({ updatedPost });
    }

    public async deletePost(postId: number, userId: string) {

        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            include: {
                media: true
            }
        })

        if (!post)
            throw new NotFoundException("The post deosn't exist");
        if (post?.userId !== userId)
            throw new ForbiddenException('You cannot delete post of someone else');

        const deletePost = await this.prisma.post.delete({
            where: {
                id: postId
            }
        })
        // console.log(`${post.media.length}`)
        try {
            const imagePath = join(process.cwd(), `./${post.media[0].url}`)
            unlinkSync(imagePath);

        } catch {
            return ({ message: "The Post have already removed from the server" })
        }

        return ({ message: "The Post deleted successfully" })
    }

    public async getPost(postId: number, userId: string) {

        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            include: {
                media: true,
                _count: {
                    select: {
                        reactions: true,
                        comments: true
                    }
                }
            }
        })

        if (!post)
            throw new NotFoundException('post Not found');
        let isLiked: boolean = false;

        if (userId !== undefined) {
            const reaction = await this.prisma.reaction.findUnique({
                where: {
                    userId_postId: {
                        userId,
                        postId
                    }
                }
            })
            if (reaction)
                isLiked = true;
        }

        return ({ post, isLiked });
    }

    public async getAllPosts(cursor: number | undefined, userId: string) {

        const limit = 10;

        const posts = await this.prisma.post.findMany({

            where: {
                ...(cursor !== undefined && {
                    id: { lt: cursor }
                })
            },
            take: limit + 1,

            orderBy: { id: 'desc' },
            include: {
                media: true,
                _count: {
                    select: {
                        reactions: true,
                        comments: true
                    }
                },
                reactions: {
                    where: { userId },
                    select: { id: true }
                }
            }
        })

        // if (!posts.at(0))
        //     throw new NotFoundException('posts Not found');

        const hasMorePosts: boolean = posts.length > limit;

        if (hasMorePosts)
            posts.pop();

        const nextCursor = hasMorePosts ?
            posts[limit - 1].id
            : null

        const ids: string[] = [];

        for (const post of posts) {
            ids.push(post.userId);
        }
        const uniqueIds = new Set(ids);

        const userIds = [...uniqueIds];

        const users: UserInfo[] = await this.getUsersByIds(userIds);

        const userMap = new Map(
            users.map((user) => [user.id, user])
        );

        const likedposts = posts.map((post: any) => {
            const { reactions, ...postData } = post;
            const user = userMap.get(post.userId);
            return ({
                ...postData,
                isLiked: reactions.length > 0,
                username: user?.username ?? "Unknown user",
                fullName: user?.fullName ?? "Unknown user"
            })
        })
        return ({ posts: likedposts, hasMorePosts, nextCursor });
    }
    public async GetUniquePosts(clubId: string | undefined, userId: string) {

        const posts = await this.prisma.post.findMany({

            where: {
                userId: clubId !== undefined ? clubId : userId,
            },

            orderBy: { id: 'desc' },
            include: {
                media: true,
                _count: {
                    select: {
                        reactions: true,
                        comments: true
                    }
                },
                reactions: {
                    where: { userId },
                    select: { id: true }
                }
            }
        })

        return ({ posts });
    }
    async deletePostsByUser(userId: string) {
        const result = await this.prisma.post.deleteMany({
            where: {
                userId,
            },
        });


        return {
            message: 'User posts deleted successfully',
            deletedPosts: result.count,
        };
    }

}