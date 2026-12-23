import { CreateUser, UserAdResponse } from "@/types/admin";

const API_URL = "/api";

export async function createUserAD(token: string | null, data: CreateUser) {
    const response = await fetch(`${API_URL}/admin/users`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        // credentials: "include",
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error("Failed to create user");
    }

    return response.json();
}

export async function getAdminUsers(
    token: string | null,
    cursor?: string | null
): Promise<UserAdResponse> {

    const url = cursor
        ? `${API_URL}/admin/users?cursor=${encodeURIComponent(cursor)}`
        : `${API_URL}/admin/users`;

    const response = await fetch(url, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Failed to fetch users");
    }

    return response.json();
}

export async function updateUsername(token: string | null, userId: string, username: string) {

    const response = await fetch(`${API_URL}/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username }),
    });

    if (!response.ok) {
        throw new Error("Failed to update username");
    }

    return response.json();
}

export async function deleteUser(token: string | null, userId: string) {
    const url = `${API_URL}/admin/users/${userId}`;

    const response = await fetch(url, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to unlike post: ${response.status}`);
    }
    const data = await response.json();


    return (data);
}