'use client'

import { ImageIcon, Video } from "lucide-react";
import { useTranslations } from "next-intl";
import { ProfilePicture } from "./ProfilePicture";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getMyProfile } from "@/lib/api/profile";
import { Profile } from "@/types/profile";
import { toast } from "react-toastify";
import { postPostMedia } from "@/lib/api/social";




const FillField = () => {
    // const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NCwicm9sZSI6IkNMVUIiLCJpYXQiOjE3OTczNTQ2NDAsImV4cCI6MTc5NzQ0MTA0MH0.ReENANnY7V_7PTKfK3s8iNxHdsvDNJE9OW6VyuSNZyI";// club
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwicm9sZSI6IkZBTiIsImlhdCI6MTc5NzM2NTcxMiwiZXhwIjoxNzk3NDUyMTEyfQ.TWbkoKSAt51XfeB21CYMInL88UYt0SjZYSQuIBt8weQ";

    const [text, setText] = useState('');

    const t = useTranslations();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [media, setMedia] = useState<File | null>(null);


    useEffect(() => {

        if (!token) return;

        getMyProfile(token)
            .then(setProfile)
            .catch(console.error);
    }, []);

    async function postPostsHandler() {
        if (!token) return;
        if (!media || !text.trim()) {
            toast.error(t("postFieldsRequiredToast"));
            return;
        }
        try {

            await postPostMedia(token, media, text);
            setText('');
            toast.success(t("postPublishedToast"))
        }
        catch (error) {
            console.log("Failed to post Post:", error);
        }

    }



    return (
        <div className="flex flex-col gap-6 bg-white rounded-xl border border-[#E5E7EB] p-4">
            <input
                type="file"
                accept="image/*"
                id="photo-upload"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && file?.size > 50 * 1024 * 1024)
                        toast.error(t("postFileTooLargeToast"));
                    if (!file?.type.startsWith('image')) {
                        toast.error(t("postImageRequiredToast"));
                        return;
                    }
                    else if (file) setMedia(file);

                }}
            />

            <input
                type="file"
                accept="video/*"
                id="video-upload"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && file?.size > 50 * 1024 * 1024)
                        toast.error(t("postFileTooLargeToast"));
                    if (!file?.type.startsWith('video'))
                        toast.error(t("postVideoRequiredToast"));
                    else if (file) setMedia(file);

                }}
            />
            <div className="flex items-center gap-3">

                <Link
                    href={`/profile`}
                >
                    <ProfilePicture path={`/images/users/${profile?.avatarUrl}`} size="size-12" />
                </Link>

                <input
                    type="text"
                    value={text}
                    placeholder={t("postPlaceholder")}
                    maxLength={255} //add this
                    onChange={(e) => setText(e.target.value)}
                    className={`flex-1 min-w-0 px-4 py-3 bg-[#F3F4F6] rounded-full focus:outline-none ${text.length > 250 ? "border-2 border-[#EF4444]" : "focus:ring-2 focus:ring-[#0055FF]"}`}
                />
            </div>

            <div className="border-t border-[#E5E7EB]" />

            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => document.getElementById('photo-upload')?.click()}
                        className={`flex items-center gap-2 px-2 sm:px-3 py-2 font-medium ${media?.type.startsWith('image') ? "border bg-[#d0d9eb]" : ""} rounded-lg bg-[#F3F4F6] text-[#0055FF] cursor-pointer hover:bg-[#d0d9eb] transition-colors duration-200`}
                    >
                        <ImageIcon className="w-5 h-5 text-[#0055FF]" />
                        <span>{t("photo")}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => document.getElementById('video-upload')?.click()}
                        className={`flex items-center gap-2 bg-[#F3F4F6] text-[#FF4D00] px-2 sm:px-3 py-2 ${media?.type.startsWith('video') ? "border bg-[#d0d9eb]" : ""} rounded-lg cursor-pointer hover:bg-[#d0d9eb] transition-colors duration-200`}
                    >
                        <Video className="w-5 h-5 text-[#FF4D00]" />
                        {t("video")}
                    </button>
                </div>

                <button
                    onClick={postPostsHandler}
                    type="button"
                    className="bg-[#0055FF] px-3 sm:px-5 py-2 rounded-lg text-white font-medium cursor-pointer hover:bg-[#0044CC] transition-colors duration-200"
                >
                    {t("sharePost")}
                </button>
            </div>

        </div>
    )
}


export default FillField;