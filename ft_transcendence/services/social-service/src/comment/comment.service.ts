import { BadGatewayException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CommentDto } from "./dtos/comment.dto.js";

type UserInfo = {
    id: string;
    username: string;
    fullName: string;
};


@Injectable()
export class CommentService {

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


    public async addComment(commentDto: CommentDto, userId: string, postId: number) {

        const { content } = commentDto;

        const post = await this.prisma.post.findUnique({
            where: { id: postId }
        })

        if (!post)
            throw new NotFoundException('post Not Found');

        const newComment = await this.prisma.comment.create({
            data: {
                userId,
                postId,
                content
            }
        })
        console.log(newComment);

        return ({ newComment });
    }

    public async getComments(cursor: number | undefined, postId: number) {

        const limit = 10;

        const post = await this.prisma.post.findUnique({
            where: { id: postId }
        })
        if (!post)
            throw new NotFoundException('post Not Found');
        const comments = await this.prisma.comment.findMany({
            where: {
                postId,
                ...(cursor !== undefined && {
                    id: { lt: cursor }
                })
            },
            take: limit + 1,
            orderBy: { id: 'desc' }
        })


        const hasMoreComments: boolean = comments.length > limit;

        if (hasMoreComments)
            comments.pop();

        const nextCursor = hasMoreComments ?
            comments[limit - 1].id
            : null

        const ids: string[] = [];

        for (const comment of comments) {
            ids.push(comment.userId);
        }
        const uniqueIds = new Set(ids);

        const userIds = [...uniqueIds];

        const users: UserInfo[] = await this.getUsersByIds(userIds);
        const userMap = new Map(
            users.map((user) => [user.id, user])
        );

        const responseComment = comments.map((comment) => {

            const user = userMap.get(comment.userId);

            return {
                ...comment,
                username: user?.username ?? "Unknown user",
                fullname: user?.fullName ?? "Unknown user"
            };
        });

        return ({ comments: responseComment, hasMoreComments, nextCursor });
    }

    public async deleteComment(commentId: number, userId: string) {

        const comment = await this.prisma.comment.findUnique({
            where: { id: commentId }
        });

        if (!comment)
            throw new NotFoundException('Comment not found');

        if (comment.userId !== userId)
            throw new ForbiddenException(
                'You are not allowed to delete this comment'
            );

        await this.prisma.comment.delete({
            where: { id: commentId }
        });

        return { message: 'Comment deleted successfully' };
    }

}