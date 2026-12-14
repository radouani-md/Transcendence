


export type Profile = {
    id: number;
    userId: number;
    fullname: string | null;
    username: string;
    email: string;
    bio: string | null;
    avatarUrl: string | null;
    coverUrl: string | null;
    role: string | null;
};


export type ProfilePhoto = {
  id: number;
  profileId: number;
  imageUrl: string;
  createdAt: string;
};

export type ProfileSavePost = {
  id: number;
  profileId: number;
  postId: number;
  createdAt: string;
}

export type Post = {
  id: number;
  content: string;
  media: {
    id: number;
    url: string;
    type: "IMAGE" | "VIDEO";
  }[];
  isLiked: boolean;
  _count: {
    reactions: number;
    comments: number;
  };
};