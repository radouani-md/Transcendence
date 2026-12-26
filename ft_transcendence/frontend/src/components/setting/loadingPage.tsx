import { t } from "i18next";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";

type skeleton =  {
    loading: string;
}

export default function SettingLoadingPage() {
    const t = useTranslations("Settings");

    return (
        <div className="relative flex-1 rounded-2xl bg-white">
        <div
            role="status"
            className="flex min-h-[calc(100dvh-80px)] w-full flex-col items-center justify-center gap-4"
        >

            <LoaderCircle className="h-10 w-10 animate-spin text-[#0055FF]" />

            <h2 className="text-lg font-semibold text-[#111111]">
                {t("loading")}
            </h2>

            <p className="text-sm text-gray-500">
                {t("pleaseWait")}
            </p>

        </div>
        </div>
    );
}