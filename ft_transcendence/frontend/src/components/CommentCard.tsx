'use client'
import { CommentP } from "@/types/post";
import { ProfilePicture } from "./ProfilePicture";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { getPublicProfile } from "@/lib/api/profile";
import { Profile } from "@/types/profile";


type PostCardProps = {
    comment: CommentP;
};

const CommentCard = ({ comment }: PostCardProps) => {
    const { accessToken, user } = useAuth();
    const [profile, setProfile] = useState<Profile | null>(null);

    useEffect(() => {

        getPublicProfile(accessToken, comment.userId)
            .then(setProfile)
            .catch(console.error);
    }, [comment.userId]);

    function timeAgo(createdAt: string) {
        const now = new Date();
        const created = new Date(createdAt);

        const diff = Math.max(0, Math.floor(
            (now.getTime() - created.getTime()) / 1000
        ));

        if (diff < 60) return "Just now";
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;

        return created.toLocaleDateString();
    }

    return (
        <div className="flex flex-col">
            <div>
                <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-2">
                        <ProfilePicture path={`/images/users/${profile?.avatarUrl ?? "/images/users/default-avatar.jpeg"}`} size="size-9" />
                        <div>
                            <p className="text-sm font-semibold"> {comment.fullname} </p>
                            <p className="text-xs text-[#6B7280]">@{comment.username}</p>
                        </div>
                    </div>
                    <span className="text-xs text-[#9CA3AF] shrink-0">
                        {timeAgo(comment.createdAt)}
                    </span>
                </div>

                <p className=" ml-10 text-sm text-[#374151] break-words [overflow-wrap:anywhere]">
                    {comment.content}
                </p>

            </div>

        </div>
    )
}

export default CommentCard;



