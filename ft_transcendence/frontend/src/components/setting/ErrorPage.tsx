"use client";

import Link from "next/link";
import { Settings, RefreshCw } from "lucide-react";



export default function SettingErrorPage() {
    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">

            <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#EFF6FF]">
                <Settings className="h-12 w-12 text-[#0055FF]" />
            </div>

            <h2 className="text-2xl font-bold text-[#111111]">
                "Failed to load setting"
            </h2>

            <p className="mt-2 max-w-sm text-sm text-[#6B7280]">
                "Something went wrong while loading this setting.Please try again."
            </p>

            <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 flex cursor-pointer items-center gap-2 rounded-xl bg-[#0055FF] px-6 py-3 font-medium text-white transition hover:bg-blue-700"
            >
                <RefreshCw className="h-4 w-4" />
                Try again
            </button>

            <Link
            
                href={"/profile"}
                className="mt-4 text-sm text-[#6B7280] hover:text-[#0055FF]"
            >
                "Back to profile"
            </Link>

        </div>
    );
}