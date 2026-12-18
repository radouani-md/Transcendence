"use client";

import Link from "next/link";
import { UserRoundX,Settings, RefreshCw } from "lucide-react";

type error ={
    er: string | null;
}

export default function ProfileError(props:error) {
    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">

            <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#EFF6FF]">
                {props.er === "setting" ? 
                    <Settings className="h-12 w-12 text-[#0055FF]" />
                : 
                    <UserRoundX className="h-12 w-12 text-[#0055FF]" />
                }
                
            </div>

            <h2 className="text-2xl font-bold text-[#111111]">
                {props.er === "setting"? "Failed to load setting": "Failed to load profile"}
                
            </h2>

            <p className="mt-2 max-w-sm text-sm text-[#6B7280]">
                {props.er === "setting"? 
                    "Something went wrong while loading this setting.Please try again."
                : 
                    "Something went wrong while loading this profile.Please try again."
                }
                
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
            
                href={props.er === "setting"? "/profile": "/home"}
                className="mt-4 text-sm text-[#6B7280] hover:text-[#0055FF]"
            >
                {props.er === "setting"? 
                    "Back to profile"
                : 
                    "Back to home"
                }
            </Link>

        </div>
    );
}