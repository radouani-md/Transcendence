import { PostMedia, PostsResponse } from "@/types/post";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

const SOCIAL_API_URL =
    process.env.NEXT_PUBLIC_SOCIAL_API_URL;
// const SOCIAL_API_URL = "http://localhost:3002";

export async function getPosts(token: string, cursor?: number | null): Promise<PostsResponse> {
    const url = cursor !== undefined
        ? `${SOCIAL_API_URL}/api/post?cursor=${cursor}`
        : `/api/post`

    console.log(url)
    const response = await fetch(url, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Failed to fetch posts");
    }
    const data = await response.json();


    return (data)
}
export async function postPostMedia(
    token: string,
    media: File,
    content: string
): Promise<PostsResponse> {

    const url = "/api/club/post";

    const formData = new FormData();
    formData.append("content", content);
    formData.append("file", media);

    const response = await fetch(url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    console.log("POST URL:", response.url);
    console.log("POST status:", response.status);

    if (!response.ok) {
        const data = await response.json();

        console.error("POST error:", data);

        const message = Array.isArray(data.message)
            ? data.message[0]
            : data.message || "Failed to create post";

        toast.error(message);

        throw new Error(message);
    }

    return response.json();
}

export async function deletePost(token: string, postId: number) {
    const url = `/api/club/post/${postId}`;

    const response = await fetch(url, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        const error = await response.text();

        console.error("Delete API error:", response.status, error);

        throw new Error(`Failed to delete post: ${response.status}`);
    }

    return true;
}