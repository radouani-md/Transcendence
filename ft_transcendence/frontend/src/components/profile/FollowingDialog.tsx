"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import Image from "next/image";

import type { FollowingDialogProps } from "@/types/profile";
import FollowingLoading from "@/components/profile/LoadingFollowing";
import FollowingErrorPage from "@/components/profile/ErrorFollowing";
import { UsersRound } from "lucide-react";
import Link from "next/link";
import { useTranslations } from 'next-intl';

export default function FollowingDialog({ open, onOpenChange, following, loading, error, }: FollowingDialogProps) {


    const IMAGE_BASE_URL = "http://localhost:3003/images/users";
    const t = useTranslations("Profile");

  return (
      
      
      
      <Dialog open={open} onOpenChange={onOpenChange} >
          <DialogContent className="flex min-h-[60vh] flex-col  text-start bg-[#F3F5F9]">
        {!loading ? 
            <FollowingLoading />
        : error ?
            <FollowingErrorPage />
        :
            <>
                <DialogHeader>
                <DialogTitle>{t("following")}</DialogTitle>
                </DialogHeader>
                <div className="max-h-96 space-y-2 overflow-y-auto">
                    { following.length == 0 ? 
                          <div className="flex flex-col items-center justify-center px-6 py-34 text-center">

                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E0EAFF]">
                            <UsersRound className="h-8 w-8 text-[#0055FF]" />
                            </div>

                            <h3 className="mt-6 text-lg font-semibold text-[#111827]">
                                {t("noFollowing")}
                            </h3>

                            <p className="mt-2 max-w-xs text-sm leading-6 text-[#6B7280]">
                                {t("noFollowingDescription")}
                            </p>
                        </div>
                    :
                        following.map((follow) => (
                            <div 
                                key={follow.id}
                                className="flex items-center gap-3 rounded-lg p-2 "
                            >
                            
                                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
                                    <Image
                                        src={
                                            follow.avatarUrl
                                                ? `${IMAGE_BASE_URL}/${follow.avatarUrl}`
                                                : "/images/default-avatar.png"
                                        }
                                        alt={follow.fullName || "Following avatar"}
                                        fill
                                        unoptimized
                                        sizes="44px"
                                        className="object-cover"
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p>{follow.fullName}</p>

                                    <p>@{follow.username}</p>
                                </div>
                                <Link
                                    href={`/profile?userId=${follow.userId}`}
                                    onClick={() => onOpenChange(false)}
                                    className="  rounded-2xl bg-[#DBEAFE] px-4 py-1 text-sm font-medium text-[#0055FF] hover:bg-[#b6d3f9]"
                                >
                                    {t("view")}
                                </Link>
                            </div>
                        ))
                    }
                </div>
            </>
        }
      </DialogContent>
    </Dialog>
  );
}