
"use client";

import { Languages } from "lucide-react";

import Link from "next/link";
import Image from "next/image";
import Logo from "../../public/images/Logo.png";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

const MobileHeader = () => {
    const pathname = usePathname();
    const isNotification = pathname === "/notification";
    const language = useLocale();
    const t = useTranslations();
    const router = useRouter();

    function changeLanguage(newLanguage: string) {
        document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
        router.refresh();
    }

    return (
        // <header className="fixed top-0 left-0 w-full h-16">
        // add youss
        <header className="fixed top-0 left-0 z-50 w-full bg-white lg:hidden"> 
            <div className="flex items-center justify-between px-4 py-3 bg-white lg:hidden border-b border-[#E5E7EB]">

                {/* FanZone Logo */}
                <Link href="/" className="flex items-center">
                    <Image
                        src={Logo}
                        alt="FanZone Logo"
                        width={168}
                        height={56}
                        className="object-contain"
                    />
                </Link>

                {/* Language Selector */}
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
                </div>

            </div>
        </header>
    );
};

export default MobileHeader;
