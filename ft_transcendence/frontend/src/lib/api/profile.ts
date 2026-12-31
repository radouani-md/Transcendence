"use client";
import type {Profile ,ProfilePhoto, Follow } from "@/types/profile"
import type {Post } from "@/types/post"
import { toast } from "react-toastify";
import {useTranslations} from "next-intl";



import { ApiConversation } from "@/types/chat";

export async function uploadPhoto(token: string | null, file: File){
  const formData = new FormData();
 

  formData.append("file", file);

  const response = await fetch("/api/profile/me/photos", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Failed to upload photo: ${response.status}`);
  }

}


export async function DeletePhoto(token: string | null, photoId: number) {

  const response = await fetch(`/api/profile/me/photo/${photoId}`,{
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    },
  });

  if (!response.ok) {
    throw new Error(`Failed: ${response.status}`);
  }

}

export async function getMyProfile(token: string | null): Promise<Profile> {
  const response = await fetch("/api/profile/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {

   
    throw new Error(`Failed to fetch profile5: ${response.status}`);
  }

  return response.json();
}

export async function getPublicProfile(token: string | null, userId: string | undefined) : Promise<Profile>{
    const responseUser =  await fetch(`/auth/users/${userId}`,{
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const response = await fetch(`/api/profile/users/${userId}`,{
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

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
      fullName: user.fullName,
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

export async function getPublicProfilePhoto(token: string, userId: string) : Promise<ProfilePhoto[]> {
    const response = await fetch(`/api/profile/users/${userId}/photos`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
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


export async function getMyPofilePost(token: string, clubId?: string | null): Promise<{ posts: Post[] }>{
  const url = clubId != null
        ? `/api/post/profile?clubId=${clubId}`
        : `/api/post/profile`
  const response = await fetch(url ,{
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to get profile photos: ${response.status}`
    );
  }


  return response.json();
}


 export async function sendMessage(token: string | null, friendId: string | null): Promise<ApiConversation> {
  if (!friendId) {
    throw new Error("Missing friendId");
  }

  const response = await fetch("/api/chat/conversations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ participantId: friendId }),
  });

  if (!response.ok) {
    throw new Error(`Failed: ${response.status}`);
  }
  return (response.json())
}

export async function sendFollow(token: string | null, frindId: string | null): Promise<Follow> {
  const response = await fetch(`/api/profile/follow/${frindId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed: ${response.status}`
    );
  }

  return response.json();
}

export async function sendUnFollow(token: string | null, frindId: string | null) {

  const response = await fetch(`/api/profile/follow/${frindId}`,{
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed: ${response.status}`
    );
  }
}


export async function getFollow(token: string | null, frindId: string | null) {
  const response = await fetch(`/api/profile/follow/${frindId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed: ${response.status}`
    );
  }

  return response.json()
}



export async function getCountFollow(token: string | null, frindId: string | null) {
  const response = await fetch(`/api/profile/follow/count/${frindId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed: ${response.status}`
    );
  }

  return response.json()
}

export async function getMyCountFollow(token: string | null) {
  const response = await fetch(`/api/profile/me/follow/count`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed: ${response.status}`
    );
  }

  return response.json()
}


export async function  getFollowers(token: string | null, userId: string) {
  const response = await fetch(`/api/profile/followers/${userId}`,{
    method: "Get",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed: ${response.status}`
    );
  }

  return response.json();
}


export async function  getFollowing(token: string | null, userId: string) {
  const response = await fetch(`/api/profile/following/${userId}`,{
    method: "Get",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed: ${response.status}`
    );
  }

  return response.json();
}
