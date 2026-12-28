"use client";

import Link from "next/link";
import { UserRoundX, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";



export default function FollowersErrorPage() {
    const t = useTranslations("Profile");

    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">

            <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#EFF6FF]">
                <UserRoundX className="h-12 w-12 text-[#0055FF]" />
            </div>

            <h2 className="text-2xl font-bold text-[#111111]">
                {t("followersErrorTitle")}
            </h2>

            <p className="mt-2 max-w-sm text-sm text-[#6B7280]">
                {t("followersErrorDescription")}
            </p>

        </div>
    );
}