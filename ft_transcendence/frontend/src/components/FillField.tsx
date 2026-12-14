import { ImageIcon, Video } from "lucide-react";
import { useTranslations } from "next-intl";
import { ProfilePicture } from "./ProfilePicture";
import Link from "next/link";




const FillField = () => {

    const t = useTranslations();




    return (
        <div className="flex flex-col gap-6 bg-white rounded-xl border border-[#E5E7EB] p-4">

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