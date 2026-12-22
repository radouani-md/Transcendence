
// import type {Profile ,ProfilePhoto, Post } from "@/types/profile"



export async function uploadAvatar(token: string | null, file: File) {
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

export async function RemoveAvatar(token: string | null){
  const response = await fetch("/api/profile/me/avatar",{
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to remove avatar: ${response.status}`
    );
  }
  return response.json();
}


export async function uploadCover(token:string | null, file:File) {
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


export async function RemoveCover(token: string | null){
  const response = await fetch("/api/profile/me/cover",{
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok)
    throw new Error(`Failed to upload avatar: ${response.status}`);

  return response.json();
}

export async function changefullName(token:string | null, fullName: string) {

  const response = await fetch("/auth/fullName",{
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fullName: fullName,
    }),
  })

  if (!response.ok){
    throw new Error(`Failed to upload avatar: ${response.status}`);
  }

  return response.json();
  
}

export async function changeUsername(token:string | null, username: string) {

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

export async function changeEmail(token:string | null, email: string) {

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


export async function changeBio(token:string | null, bio: string) {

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

export async function changePassword(token:string | null, currentPassword:string, newPassword:string, confirmPassword:string) {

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


export async function DeleteAccontProfile(token:string | null){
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

export async function DeleteAccontAuth(token:string | null){

  const response = await fetch(
      `/auth/delete/`,
      {
          method: "DELETE",
          headers: {
              Authorization: `Bearer ${token}`,
          },
      },
  );

  if (!response.ok) {
      throw new Error(
          `Auth Service delete failed: ${response.status}`
      );
  }
}

export async function DeleteAccontPost(token:string | null){

  const response = await fetch(`/api/post/user`,
      {
          method: "DELETE",
          headers: {
              Authorization: `Bearer ${token}`,
          },
      },
  );

  if (!response.ok) {
      throw new Error(
          `Auth Service delete failed: ${response.status}`
      );
  }
}