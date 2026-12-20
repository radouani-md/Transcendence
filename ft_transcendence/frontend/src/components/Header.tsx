"use client";

import "../app/globals.css";
import Image from "next/image";
import profile from "../../public/images/mradouan7.jpg"
import { Bell, Languages } from 'lucide-react'
import { Search } from "lucide-react";
import Link from "next/link";
import { Store } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ProfilePicture } from "./ProfilePicture";
import { translations } from "@/lib/translations";

// add youssef
import { useEffect, useState } from "react";
import { getMyProfile } from "@/lib/api/profile";
import type { Profile } from "@/types/profile";
import SearchBar from "@/components/components-profile/SearchBar";
import { useAuth } from "@/context/AuthContext";


const Header = () => {
    const { accessToken, isLoading, user } = useAuth();
    const pathname = usePathname();
    const isNotification = pathname === "/notification"

    const language = useLocale();
    const t = useTranslations();
    const router = useRouter();


    function changeLanguage(newLanguage: string) {
        document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
        router.refresh();
    }

    const [profile, setProfile] = useState<Profile | null>(null);

    useEffect(() => {
        // const token = sessionStorage.getItem("access_token"); // add youssef
        const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6IkNMVUIiLCJpYXQiOjE3OTc1MjAwMjUsImV4cCI6MTc5NzYwNjQyNX0.ZvK5WQz4SfdcirUS93EapREBYYR3Wr-TFLX9qZXTRiU";


        if (!accessToken || isLoading || user?.role === "ADMIN") return;

        getMyProfile(accessToken)
            .then(setProfile)
            .catch(console.error);
    }, [accessToken]);

    return (
        <header className="fixed top-0 right-0 left-67 z-30 h-20 bg-white border-b border-[#E5E7EB]">
            <div className="w-full h-full max-w-7xl mx-auto px-4 xl:px-6 flex items-center gap-4 xl:gap-6">

                {/* LEFT: Title */}
                <div className="shrink-0">
                    <h1 className="text-3xl font-bold text-[#111111] whitespace-nowrap">
                        {t("globalFeed")}
                    </h1>
                </div>

                {/* CENTER: Search */}
                <SearchBar />
                <div className="flex-1 min-w-0 max-w-md">
                    <div className="flex items-center bg-[#F3F4F6] rounded-full px-3 xl:px-4 py-2 gap-2 focus-within:ring-2 focus-within:ring-[#0055FF]">
                        <Search className="w-5 h-5 shrink-0 text-[#6B7280]" />

                        <input
                            type="text"
                            placeholder={t("searchPlaceholder")}
                            className="w-full min-w-0 bg-transparent focus:outline-none"
                        />
                    </div>
                </div>

                {/* RIGHT: Marketplace, Notification, Profile */}
                <div className="flex items-center gap-3 xl:gap-4 shrink-0 ml-auto">

                    <Link
                        href="/marketplace"
                        className="flex items-center gap-2 shrink-0 whitespace-nowrap bg-[#FFF0E8] text-[#FF4D00] px-3 xl:px-4 py-1.5 text-sm rounded-full hover:text-[#FFF0E8] hover:bg-[#FF4D00] font-medium transition-colors duration-200"
                    >
                        <Store className="w-4 h-4 shrink-0" />
                        <span className="hidden xl:inline">	{t("marketplace")}</span>
                    </Link>
                    <div className="flex items-center gap-2 rounded-lg bg-[#F3F4F6] px-3 py-2 hover:bg-[#E5E7EB]">
                        <Languages className="h-4 w-4" />

                        <select
                            value={language}
                            onChange={(e) => changeLanguage(e.target.value)}
                            aria-label={t("switchLanguage")}
                            className="cursor-pointer bg-transparent text-sm font-medium outline-none"
                        >
                            <option value="en">EN</option>
                            <option value="fr">FR</option>
                            <option value="ar">AR</option>
                        </select>
                    </div>
                    <Link href="/notification" className="relative shrink-0">
                        <Bell
                            className={`h-6 w-6 ${isNotification ? "text-[#0055FF]" : "text-[#111111]"
                                }`}
                        />
                        {!isNotification && (
                            <span className="absolute -top-0.5 -right-0.5 rounded-full bg-[#FF4D00] w-3 h-3" />
                        )}
                    </Link>

                    {user?.role !== "ADMIN" && (
                        <Link href="/profile" className="flex items-center gap-3 shrink-0">

                            <ProfilePicture size="size-10" path={`/images/users/${profile?.avatarUrl}`} />

                            <div className="hidden xl:flex flex-col min-w-0 max-w-40">
                                <p className="text-sm font-semibold truncate">
                                    {user?.fullName}
                                </p>
                                <p className="text-xs text-[#6B7280] truncate">
                                    @{user?.username}
                                </p>
                            </div>
                        </Link>
                    )}

                </div>
            </div>
        </header>
    )
}

export default Header;