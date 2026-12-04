"use client";

import Link from "next/link";
import Image from "next/image";
import profile from "../../public/images/mradouan7.jpg"
import { House, Users, Monitor, UserRound, Store, Ticket, Settings, MessageCircle, MessagesSquare, LayoutDashboard } from "lucide-react";
import { usePathname } from "next/navigation";
import { LiaTvSolid } from "react-icons/lia";
import path from "path";
import { useTranslations } from "next-intl";



const SidbarMobile = () => {
    const pathname = usePathname();
    const role = "ADMIN";
    const isHome = pathname === '/home';
    const isUsers = pathname === '/users';
    const isMarketplace = pathname === '/marketplace';
    const isTickets = pathname === '/tickets';
    const isProfile = pathname === '/profile';
    const isMatches = pathname === '/matches';
    const isChat = pathname === '/chat';
    const t = useTranslations();



    return (
        <aside >
            <nav className="px-1 sm:px-2 py-2 fixed bottom-0 left-0 w-full lg:hidden z-50 border-t border-[#E5E7EB] bg-white">
                <div className="flex items-center justify-between w-full gap-1">

                    <Link href="/home" className={`min-w-0 flex-1 px-0.5 sm:px-2 py-2 text-[10px] sm:text-xs flex flex-col items-center gap-1 text-center hover:text-[#0055FF] transition-colors duration-200 ${isHome ? "text-[#0055FF]" : "text-[#6B7280]"}`} >
                        <House className="size-5" />
                        <span>  {t("home")} </span>

                    </Link>
                    {role === "ADMIN" && (

                        <Link href="/admin" className={`min-w-0 flex-1 px-0.5 sm:px-2 py-2 text-[10px] sm:text-xs flex flex-col items-center gap-1 text-center hover:text-[#0055FF] transition-colors duration-200 ${isHome ? "text-[#0055FF]" : "text-[#6B7280]"}`} >
                            <LayoutDashboard className="size-5" />
                            <span> {t("dashboard")} </span>

                        </Link>
                    )}
                    <Link href="/matches" className={`min-w-0 flex-1 px-0.5 sm:px-2 py-2 text-[10px] sm:text-xs flex flex-col items-center gap-1 text-center hover:text-[#0055FF] transition-colors duration-200 ${isMatches ? "text-[#0055FF]" : "text-[#6B7280]"}`} >
                        <Monitor className="size-5" />
                        <span> {t("matches")} </span>
                    </Link>
                    <Link href="/marketplace" className={`min-w-0 flex-1 px-0.5 sm:px-2 py-2 text-[10px] sm:text-xs flex flex-col items-center gap-1 text-center hover:text-[#0055FF] transition-colors duration-200 ${isMarketplace ? "text-[#0055FF]" : "text-[#6B7280]"}`} >
                        <Store className="size-5" />
                        <span> {t("marketplace")} </span>
                    </Link>
                    <Link href="/chat" className={`min-w-0 flex-1 px-0.5 sm:px-2 py-2 text-[10px] sm:text-xs flex flex-col items-center gap-1 text-center hover:text-[#0055FF] transition-colors duration-200 ${isChat ? "text-[#0055FF]" : "text-[#6B7280]"}`} >
                        <MessagesSquare className="size-5" />
                        <span> {t("chat")} </span>
                    </Link>
                    {role !== "ADMIN" && (

                        <Link href="/profile" className={`min-w-0 flex-1 px-0.5 sm:px-2 py-2 text-[10px] sm:text-xs flex flex-col items-center gap-1 text-center hover:text-[#0055FF] transition-colors duration-200 ${isProfile ? "text-[#0055FF]" : "text-[#6B7280]"}`} >
                            {/* <Image 
                                    src={profile}
                                    alt="user prifle"
                                    className={`rounded-full h-7 w-7 text-base object-cover text-[#6B7280] ${isProfile? "text-[#0055FF]":""}`} 
                                /> */}
                            <UserRound className="w-7 h-7" />
                            <span> {t("profile")} </span>
                        </Link>
                    )}

                </div>


            </nav>
        </aside>
    );
}


export default SidbarMobile;