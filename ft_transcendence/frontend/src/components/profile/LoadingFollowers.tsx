import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";

export default function FollowersLoading() {
    const t = useTranslations("Profile");

    return (
        <div className="relative flex-1 rounded-2xl bg-white">
        <div
            role="status"
            className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center"
        >

            <LoaderCircle className="h-7 w-7 animate-spin text-[#0055FF]" />

            <h2 className="text-lg font-semibold text-[#111111]">
                {t("loadingFollowers")}
            </h2>

            <p className="text-sm text-gray-500">
                {t("pleaseWait")}
            </p>

        </div>
        </div>
    );
}