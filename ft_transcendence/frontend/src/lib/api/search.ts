import { SearchUser } from "@/types/search";

export async function searchUsers(token: string, query: string, signal?: AbortSignal) : Promise<SearchUser[]> {

    const response = await fetch(`/auth/users/search?q=${encodeURIComponent(query)}`,{
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        signal,
    });

    if (!response.ok){
        throw new Error("Failed to search users");
    }

    return response.json();
}