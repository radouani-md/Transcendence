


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

export type ImageCoverProps = {
  coverUrl: string | null;
};

export type ImageAvatarProps = {
  avatarUrl: string | null;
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

export type Follow = {
  followerId: number,
  followingId: number,
}


export type FollowersDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  followers : Follower[];
  loading: boolean;
  error: string | null;
};

export type Follower = {
  id: number;
  userId: string;
  fullName: string;
  username: string;
  avatarUrl: string | null;
};

export type FollowingDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  following : Folloing[];
  loading: boolean;
  error: string | null;
};

export type Folloing = {
  id: number;
  userId: string;
  fullName: string;
  username: string;
  avatarUrl: string | null;
};

export type Follw = {
  isFollowing: boolean,
}

export type countFollow = {
  followers: number,
  following: number,
}