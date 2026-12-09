import { promises } from "dns";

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

export async function getMyProfile(token: string): Promise<Profile> {
  const response = await fetch("/api/profile/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch profile: ${response.status}`);
  }

  return response.json();
}

export async function getPublicProfile(userId: string) : Promise<Profile>{
    const responseUser =  await fetch(`/auth/users/${userId}`);
    const response = await fetch(`/api/profile/users/${userId}`);

    if (!responseUser.ok){
        throw new Error("Failed to get user");
    }

    if (!response.ok) {
      const error = await response.text();

      throw new Error(
        `Failed to get profile: ${response.status} - ${error}`
      );
    }
    const profile = await response.json();
    const user = await responseUser.json();

    return {
      id: profile.id,
      userId: profile.userId,
      fullname: user.fullname,
      username: user.username,
      email: "",
      role: user.role,
      bio: profile.bio,
      avatarUrl: profile.avatarUrl,
      coverUrl: profile.coverUrl,
    };
}


export async function getMyProfilePhoto(token: string): Promise<ProfilePhoto[]> {
  const response = await fetch("/api/profile/me/photos", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to get profile photos: ${response.status}`
    );
  }

  return response.json();
}

export async function getPublicProfilePhoto(userId: string) : Promise<ProfilePhoto[]> {
    const response = await fetch(`/api/profile/users/${userId}/photos`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    if (!response.ok){
      throw new Error(
        `Failed to get profile photos: ${response.status}`
      );
    }

    return response.json();
}

export async function getPostId(token: string): Promise<ProfileSavePost[]> {
  const response = await fetch("/api/profile/me/savePosts", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to get profile photos: ${response.status}`
    );
  }
  return response.json();
}


export async function getMyProfileSavePhoto(token: string): Promise<Post[]> {
  
  const savePosts = await getPostId(token);

  const Posts = await Promise.all(
    savePosts.map(async (savedPost) => {
      const response = await fetch(`api/post/${savedPost.postId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          `Failed to get profile photos: ${response.status}`
        );
      }
      return response.json() as Promise<Post>;
    })
  );
  
  return Posts;
}




