import { CreateUser } from "@/types/admin";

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

export async function getAdminUsers(token: string | null) {
    const response = await fetch(`${API_URL}/admin/users`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch users");
    }

    return response.json();
}

export async function updateUsername( token: string | null, userId: number, username: string) {
    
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

export async function deleteUser(token: string | null, userId: number) {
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