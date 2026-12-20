"use client";


import { Bell, Languages, LogOut } from "lucide-react";

import Link from "next/link";
import Image from "next/image";
import Logo from "../../public/images/Logo.png"
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";






const MobileHeader = () => {

    const pathname = usePathname();
    const isNotification = pathname === "/notification"
    const language = useLocale();
    const t = useTranslations();
    const router = useRouter();


    function changeLanguage(newLanguage: string) {
        document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
        router.refresh();
    }


    const confirmLogout = () => {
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
                            // onClick={handleLogout}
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


    return (
        <header className="fixed top-0 left-0 w-full h-16">
            <div className="flex items-center justify-between px-4 py-3 bg-white lg:hidden border-b border-[#E5E7EB]">
                <Link href="/" className="flex items-center ">
                    <Image
                        src={Logo}
                        alt="FanZone Logo"
                        width={168}
                        height={56}
                        className="object-contain"
                    />
                </Link>
                <div className="flex items-center">
                    <div className="flex items-center gap-2 rounded-lg bg-[#F3F4F6] px-3 py-1 h-10 hover:bg-[#E5E7EB]">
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
                    <button
                        type="button"
                        onClick={confirmLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:text-[#EF4444] transition-colors duration-200 cursor-pointer"
                    >
                        <LogOut className={`h-6 w-6 `} />
                    </button>
                </div>

            </div>

        </header>
    );
}

export default MobileHeader;