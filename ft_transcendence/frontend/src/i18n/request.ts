import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { translations } from "@/lib/translations";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const savedLanguage = cookieStore.get("language")?.value;
  const locale =
    savedLanguage === "ar" || savedLanguage === "fr"
      ? savedLanguage
      : "en";

  return {
    locale,
    messages: translations[locale],
  };
});