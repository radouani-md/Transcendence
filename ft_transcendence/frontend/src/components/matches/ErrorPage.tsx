"use client";

import Link from "next/link";
import { CalendarX, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";


export default function ErrorPageMatche() {
    const t = useTranslations("Matches");

    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">

            <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#EFF6FF]">
                
                <CalendarX className="h-12 w-12 text-[#0055FF]" />
            </div>

            <h2 className="text-2xl font-bold text-[#111111]">
                {t("error")}  
            </h2>

            <p className="mt-2 max-w-sm text-sm text-[#6B7280]">
                {t("errorDescription")}
            </p>

            <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 flex cursor-pointer items-center gap-2 rounded-xl bg-[#0055FF] px-6 py-3 font-medium text-white transition hover:bg-blue-700"
            >
                <RefreshCw className="h-4 w-4" />
                {t("tryAgain")}
            </button>

            <Link
            
                href={"/home"}
                className="mt-4 text-sm text-[#6B7280] hover:text-[#0055FF]"
            >
                    {t("backToHome")}
            </Link>

        </div>
    );
}