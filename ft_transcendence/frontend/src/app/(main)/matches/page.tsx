"use client";
import { Match } from "@/types/matches";
import { getMatches } from "@/lib/api/matches";
import { useState, useEffect } from "react";
import { MatchCard } from "@/components/matches/MatchCard";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from "@/components/ui/tabs";
import { TbAvocado } from "react-icons/tb";
import { Radio } from "lucide-react";
import Skeleton from "@/components/matches/loadingPage";
import ErrorPageMatche from "@/components/matches/ErrorPage";
import { useTranslations } from "next-intl";

const Matches = () => {

  const [matches, setMatches] = useState<Match[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState("ALL");
  const t = useTranslations("Matches");

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);
    async function loadMatches() {
      try {
        const data = await getMatches(controller.signal);

        if (!controller.signal.aborted)
          setMatches(data.matches);

      } catch (error) {

        if (!controller.signal.aborted)
          setError("Failed to load matches");

      } finally {

        if (!controller.signal.aborted)
          setIsLoading(false);
      }
    }

    loadMatches();
    return () => {
      controller.abort();
    };

  }, []);

  const visibleMatches = matches.filter((match) => {

    if (activeTab === "ALL")
      return true;

    if (activeTab === "LIVE")
      return (
        match.status === "LIVE" ||
        match.status === "IN_PLAY" ||
        match.status === "PAUSED"
      );

    if (activeTab === "UPCOMING")
      return (
        match.status === "TIMED" ||
        match.status === "SCHEDULED"
      );

    if (activeTab === "FINISHED")
      return match.status === "FINISHED";

    return false;
  })

  return (
    <>
      {isLoading ?
        <Skeleton />
        : error ?
          <ErrorPageMatche />
          :
          <div className="p-10">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
            >
              <TabsContent value={activeTab}>
                <TabsList className="h-9 gap-1">
                  <TabsTrigger value="ALL">
                    {t("allMatches")}
                  </TabsTrigger>
                  <TabsTrigger value="LIVE">
                    {t("live")}
                  </TabsTrigger>
                  <TabsTrigger value="UPCOMING">
                    {t("upcoming")}
                  </TabsTrigger>
                  <TabsTrigger value="FINISHED">
                    {t("finished")}
                  </TabsTrigger>
                </TabsList>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                  {visibleMatches.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center min-h-[65vh] w-full text-center">
                      <Radio className="size-20 text-[#0055FF] mb-4" />
                      <h2 className="text-xl font-semibold">
                        {activeTab === "LIVE"
                          ? t("noLiveMatches")
                          : t("noMatches")}
                      </h2>
                      <p className="text-sm text-[#6B7280] mt-2">
                        {activeTab === "LIVE"
                          ? t("noLiveMatchesDescription")
                          : t("noMatchesDescription")}
                      </p>

                    </div>
                  )
                    :
                    <>
                      {visibleMatches.map((match) => (
                        <MatchCard key={match.id} match={match} />
                      ))}
                    </>
                  }
                </div>
              </TabsContent>
            </Tabs>
          </div>
      }
    </>
  );
};

export default Matches;