"use client";

import { useState, useEffect, useTransition } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { searchUsers } from "@/lib/api/search";
import { SearchUser } from "@/types/search";
import { useTranslations } from "use-intl";

export default function SearchBar() {

    const [query, setQuery] = useState("");
    const [users, setUsers] = useState<SearchUser[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const t = useTranslations()

    const { accessToken } = useAuth();

    useEffect(() => {

        setUsers([]);
        setError(null);

        if (!accessToken || query.trim().length < 2) {
            setIsLoading(false);
            return;
        }

        const controller = new AbortController();

        setIsLoading(true);

        const timer = setTimeout(async () => {

            try {

                const data = await searchUsers(
                    accessToken,
                    query,
                    controller.signal
                );

                if (!controller.signal.aborted)
                    setUsers(data);

            } catch (error) {

                if (!controller.signal.aborted)
                    setError(t("searchError"));

            } finally {

                if (!controller.signal.aborted)
                    setIsLoading(false);

            }

        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };

    }, [query, accessToken]);

    return (

        <div className="relative w-full max-w-md">

            {/* Search Input */}

            <div className="flex items-center gap-3 bg-[#F3F4F6] rounded-full px-4 py-3">

                <Search className="size-5 text-[#6B7280]" />

                <input
                    type="text"
                    placeholder={t("searchPlaceholder")}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="w-full bg-transparent outline-none text-sm"
                />

            </div>

            {/* Search Results */}

            {query.trim().length >= 2 && accessToken && (

                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E5E7EB] rounded-xl shadow-lg z-50">

                    {isLoading ? (

                        <p className="p-4 text-sm">
                            {t("searching")}
                        </p>

                    ) : error ? (

                        <p className="p-4 text-sm text-red-500">
                            {error}
                        </p>

                    ) : users.length === 0 ? (

                        <p className="p-4 text-sm text-[#6B7280]">
                            {t("noUsersFound")}
                        </p>

                    ) : (

                        users.filter((user) => user.fullName.toLocaleLowerCase() !== "administrator" && user.username.toLocaleLowerCase() !== "admin").map((user) => (

                            <Link
                                key={user.id}
                                href={`/profile?userId=${user.id}`}
                                onClick={() => setQuery("")}
                                className="block p-3 hover:bg-[#F3F4F6]"
                            >

                                <p className="font-semibold text-sm">
                                    {user.fullName}
                                </p>

                                <p className="text-xs text-[#6B7280]">
                                    @{user.username}
                                </p>

                            </Link>

                        ))

                    )}

                </div>

            )}

        </div>

    );
}