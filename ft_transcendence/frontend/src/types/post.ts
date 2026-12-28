import { Product } from "./product";

type MediaType = "IMAGE" | "VIDEO";


export type PostMedia = {
    id: number;
    url: string;
    type: MediaType;
}

export type Reaction = {
    id: number;
    userId: number;
}

export type ClubPost = {
    id: number;
    logoUrl: string;
    posts: Post[]
    reaction: Reaction
}


export type Post = {
    id: number;
    userId: string;
    username: string;
    fullName: string;
    content: string;
    isLiked: boolean;
    media: PostMedia[];
    _count: {
        reactions: number;
        comments: number;
    };
};

export type PostsResponseM = {
    posts: Post[];
    hasMorePosts: boolean;
    nextCursor: number | null;
}


export type CommentP = {
    username: string;
    fullname: string;
    id: number;
    content: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
    postId: number;
}



export type PostsResponse = {
    posts: Post[];
    hasMorePosts: boolean;
    nextCursor: number | null;
    userId: number; // add youssef
};
export type PostsResponseProfile = {
    posts: Post[];
};

export type CommentsResponse = {
    comments: CommentP[];
    hasMoreComments: boolean;
    nextCursor: number | null;
};
