import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnsupportedMediaTypeException } from "@nestjs/common";
import { PostDto, UpdatePostDto } from "./dtos/post.dto.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { MediaType } from "../generated/prisma/enums.js";
import { join } from 'node:path';
import { fileTypeFromBuffer, fileTypeFromFile } from "../../node_modules_backup/file-type/source/index.js";
import { unlink } from 'node:fs/promises';
import { unlinkSync } from "node:fs";
@Injectable()
export class PostService {

    constructor(private readonly prisma: PrismaService) { }

    public async sharePost(postDto: PostDto, userId: number, file: Express.Multer.File) {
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

    public async updatePost(updatePostDto: UpdatePostDto, postId: number, userId: number, file: Express.Multer.File) {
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

    public async deletePost(postId: number, userId: number) {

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

    public async getPost(postId: number, userId: number) {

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

    public async getAllPosts(cursor: number | undefined, userId: number) {

        const limit = 3;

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
        const likedposts = posts.map((post) => {
            const { reactions, ...postData } = post;
            return ({
                ...postData,
                isLiked: reactions.length > 0
            })
        })
        return ({ posts: likedposts, hasMorePosts, nextCursor });
    }
    public async GetUniquePosts(clubId: number | undefined, userId: number) {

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


}