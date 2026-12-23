


export type Profile = {
    id: number;
    userId: string;//aaaa
    fullName: string | null;
    username: string;
    email: string;
    bio: string | null;
    avatarUrl: string | null;
    coverUrl: string | null;
    role: string | null;
};


export type ProfilePhoto = {
  id: number;
  profileId: string; // aaa
  imageUrl: string;
  createdAt: string;
};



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