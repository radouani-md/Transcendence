
import type {Profile ,ProfilePhoto, ProfileSavePost, Post } from "@/types/profile"



export async function uploadAvatar(token: string, file: File) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch("/api/profile/me/avatar", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Failed to upload avatar: ${response.status}`);
  }

  return response.json();
}

export async function RemoveAvatar(token: string){
  const response = await fetch("api/profile/me/avatar",{
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}


export async function uploadCover(token:string, file:File) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch("/api/profile/me/cover",{
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok){
    throw new Error(`Failed to upload avatar: ${response.status}`);
  }

  return response.json();
  
}


export async function RemoveCover(token: string){
  const response = await fetch("api/profile/me/cover",{
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok)
    throw new Error(`Failed to upload avatar: ${response.status}`);

  return response.json();
}

export async function changeFullname(token:string, fullname: string) {

  const response = await fetch("/auth/fullname",{
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fullname: fullname,
    }),
  })

  if (!response.ok){
    throw new Error(`Failed to upload avatar: ${response.status}`);
  }

  return response.json();
  
}

export async function changeUsername(token:string, username: string) {

  const response = await fetch("/auth/username",{
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: username,
    }),
  })

  if (!response.ok){
    throw new Error(`Failed to upload avatar: ${response.status}`);
  }

  return response.json();
  
}

export async function changeEmail(token:string, email: string) {

  const response = await fetch("/auth/email",{
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email,
    }),
  })

  if (!response.ok){
    throw new Error(`Failed to upload avatar: ${response.status}`);
  }

  return response.json();
  
}


export async function changeBio(token:string, bio: string) {

  const response = await fetch("/api/profile/me/bio",{
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      bio: bio,
    }),
  })

  if (!response.ok){
    throw new Error(`Failed to upload avatar: ${response.status}`);
  }

  return response.json();
  
}

export async function changePassword(token:string, currentPassword:string, newPassword:string, confirmPassword:string) {

  const response = await fetch("/auth/password",{
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      currentPassword: currentPassword,
      newPassword: newPassword,
      confirmPassword: confirmPassword,
    }),
  })

  if (!response.ok){
    throw new Error(`Failed to upload avatar: ${response.status}`);
  }

  return response.json();
  
}


export async function DeleteAccont(token:string){
  const response = await fetch("/api/profile/me/delete",{
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok)
    throw new Error(`Failed to upload avatar: ${response.status}`);
  return response.json();
}