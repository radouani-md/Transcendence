
export type Profile = {
    id: number;
    userId: number;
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

export async function getMyProfilePhoto(
  token: string
): Promise<ProfilePhoto[]> {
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