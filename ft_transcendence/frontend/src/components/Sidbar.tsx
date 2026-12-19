
"use client";

import Link from "next/link";
import Image from "next/image";
import Logo from "../../public/images/Logo.png";
import {
    House,
    Store,
    Ticket,
    Settings,
    Monitor,
    MessagesSquare,
    UserRound,
    LayoutDashboard,
    LogOut,
    Trophy,
} from "lucide-react";

import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

const Sidbar = () => {
    const pathname = usePathname();
    const router = useRouter();
    const t = useTranslations();

    // Temporary role for testing
    const role: string = "FAN";
    const isAdmin = role === "ADMIN";


    const confirmDelete = () => {
        toast(
            ({ closeToast }) => (
                <div>
                    <p className="text-black">{t("confirmLogoutTitle")}</p>

                    <p className="text-black">{t("confirmLogoutDescription")}</p>

                    <div className="flex gap-2 mt-4">
                        <button className="cursor-pointer px-3 py-2 rounded-lg hover:bg-[#e6e0e0]" onClick={closeToast}>
                            {t("cancel")}
                        </button>

                        <button
                            onClick={handleLogout}
                            className="bg-red-500 text-white px-3 py-2 rounded-lg cursor-pointer hover:bg-[#fb2c36d2]"
                        >
                            {t("logout")}
                        </button>
                    </div>
                </div>
            ),
            {
                position: "bottom-right",
                closeButton: false,
                progressClassName: "!bg-[#0055FF] !bg-none"
            }
        );
    };


    const handleLogout = () => {
        // sessionStorage.removeItem("token");
        // router.replace("/login");
        // router.refresh();
    };

    const linkClass = (active: boolean) =>
        `flex items-center gap-3 px-4 py-2
        hover:bg-[#EFF6FF] hover:text-[#0055FF]
        hover:border-r-4 hover:border-[#0055FF]
        transition-colors duration-200 rounded-xl
        ${active
            ? "bg-[#EFF6FF] text-[#0055FF] border-r-4 border-[#0055FF]"
            : ""
        }`;

    return (
        <aside className="hidden lg:flex lg:flex-col lg:fixed lg:top-0 lg:left-0 lg:h-screen w-67 overflow-y-auto border-r border-[#E5E7EB] bg-white z-40">

            {/* Logo */}
            <Link href="/" className="flex items-center px-4 py-5 gap-2">
                <Image
                    src={Logo}
                    alt="FanZone Logo"
                    width={168}
                    height={56}
                    className="w-auto h-auto object-contain"
                />
            </Link>

            {/* Navigation */}
            <nav className="mx-5 flex flex-col gap-1">

                {/* Home — Everyone */}
                <Link
                    href="/home"
                    className={linkClass(pathname === "/home")}
                >
                    <House className="w-5 h-5" />
                    <span>{t("home")}</span>
                </Link>

                {/* Dashboard — ADMIN only */}
                {isAdmin && (
                    <Link
                        href="/admin"
                        className={linkClass(pathname === "/admin")}
                    >
                        <LayoutDashboard className="w-5 h-5" />
                        <span>{t("dashboard")}</span>
                    </Link>
                )}

                {!isAdmin && (
                    <>
                        <Link
                            href="/marketplace"
                            className={linkClass(pathname === "/marketplace")}
                        >
                            <Store className="w-5 h-5" />
                            <span>{t("marketplace")}</span>
                        </Link>

                        <Link
                            href="/tickets"
                            className={linkClass(pathname === "/tickets")}
                        >
                            <Ticket className="w-5 h-5" />
                            <span>{t("tickets")}</span>
                        </Link>

                        <Link
                            href="/matches"
                            className={linkClass(pathname === "/matches")}
                        >
                            <Monitor className="w-5 h-5" />
                            <span>{t("matches")}</span>
                        </Link>
                    </>
                )}

                <Link
                    href="/chat"
                    className={linkClass(pathname === "/chat")}
                >
                    <MessagesSquare className="w-5 h-5" />
                    <span>{t("chat")}</span>
                </Link>

                {!isAdmin && (
                    <>
                        <Link
                            href="/standings"
                            className={linkClass(pathname === "/standings")}
                        >
                            <Trophy className="w-5 h-5" />
                            <span>{t("standings")}</span>
                        </Link>
                        <Link
                            href="/profile"
                            className={linkClass(pathname === "/profile")}
                        >
                            <UserRound className="w-5 h-5" />
                            <span>{t("profile")}</span>
                        </Link>

                        <Link
                            href="/settings"
                            className={linkClass(pathname === "/settings")}
                        >
                            <Settings className="w-5 h-5" />
                            <span>{t("settings")}</span>
                        </Link>
                    </>
                )}

            </nav>

            <div className="mt-auto px-5 pt-6 pb-5">
                <div className="border-t border-[#E5E7EB] pt-4">
                    <button
                        type="button"
                        onClick={confirmDelete}
                        className="flex items-center gap-3 px-4 py-3  text-[#EF4444] cursor-pointer"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>{t("logout")}</span>
                    </button>
                </div>
            </div>

        </aside>
    );
};

export default Sidbar;
