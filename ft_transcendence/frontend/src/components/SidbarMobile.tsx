
"use client";

import Link from "next/link";
import {
    House,
    Monitor,
    UserRound,
    Store,
    MessagesSquare,
    LayoutDashboard,
    Settings,
    Trophy,
} from "lucide-react";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";

const SidbarMobile = () => {
    const { user } = useAuth();

    const pathname = usePathname();
    const t = useTranslations();



    const linkClass = (active: boolean) =>
        `min-w-0 flex-1 px-0.5 sm:px-2 py-2
        text-[10px] sm:text-xs
        flex flex-col items-center gap-1 text-center
        hover:text-[#0055FF]
        transition-colors duration-200
        ${active
            ? "text-[#0055FF]"
            : "text-[#6B7280]"
        }`;

    return (
        <aside>
            <nav className="px-1 sm:px-2 py-2 fixed bottom-0 left-0 w-full lg:hidden z-50 border-t border-[#E5E7EB] bg-white">

                <div className="flex items-center justify-between w-full gap-1">

                    {/* Home — Everyone */}
                    <Link
                        href="/home"
                        className={linkClass(pathname === "/home")}
                    >
                        <House className="size-5" />
                        <span>{t("home")}</span>
                    </Link>

                    {/* Dashboard — ADMIN only */}
                    {user?.role === "ADMIN" && (
                        <Link
                            href="/admin"
                            className={linkClass(pathname === "/admin")}
                        >
                            <LayoutDashboard className="size-5" />
                            <span>{t("dashboard")}</span>
                        </Link>
                    )}

                    <Link
                        href="/chat"
                        className={linkClass(pathname === "/chat")}
                    >
                        <MessagesSquare className="size-5" />
                        <span>{t("chat")}</span>
                    </Link>

                    <Link
                        href="/marketplace"
                        className={linkClass(pathname === "/marketplace")}
                    >
                        <Store className="size-5" />
                        <span>{t("marketplace")}</span>
                    </Link>

                    {/* Matches and Marketplace — FAN / CLUB */}
                    {user?.role !== "ADMIN" && (
                        <>
                            <Link
                                href="/matches"
                                className={linkClass(pathname === "/matches")}
                            >
                                <Monitor className="size-5" />
                                <span>{t("matches")}</span>
                            </Link>

                            <Link
                                href="/standings"
                                className={linkClass(pathname === "/standings")}
                            >
                                <Trophy className="size-5" />
                                <span> {t("standings")} </span>
                            </Link>
                        </>
                    )}

                    {user?.role !== "ADMIN" && (
                        <>
                            <Link
                                href="/profile"
                                className={linkClass(pathname === "/profile")}
                            >
                                <UserRound className="size-5" />
                                <span>{t("profile")}</span>
                            </Link>
                            <Link
                                href="/settings"
                                className={linkClass(pathname === "/settings")}
                            >
                                <Settings className="size-5" />
                                <span>{t("settings")}</span>
                            </Link>
                        </>

                    )}

                </div>

            </nav>
        </aside>
    );
};

export default SidbarMobile;
