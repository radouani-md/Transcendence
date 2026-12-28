
"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
// Loads the real table from our API.
import { useStandings } from "@/lib/useStandings";
import type { LeagueCode } from "@/types/standings";
import StandingsStatus from "../standings/StandingsStatus";
import TeamLogo from "../standings/TeamLogo";

// The two league buttons. label is the name of the translation.
const leagues = [
  { code: "PL", label: "premierLeague" },
  { code: "PD", label: "laLiga" },
] as const;

// The landing page only shows the best teams, the full table is in /standings.
const TEAMS_SHOWN = 10;

export default function StandingsPreview() {
  const t = useTranslations("standingsPreview");
  const language = useLocale();
  const isArabic = language === "ar";

  // Premier League is open first.
  const [league, setLeague] = useState<LeagueCode>("PL");
  const { teams, loading, failed, retry } = useStandings(league);

  return (
    <section
      id="standings"
      dir={isArabic ? "rtl" : "ltr"}
      className="bg-white px-6 py-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#155DFB]">
            {t("badge")}
          </p>

          <h2 className="text-4xl font-extrabold text-[#111827] md:text-5xl">
            {t("title")}
          </h2>

          <p className="mt-4 text-gray-500">
            {t("description")}
          </p>
        </div>

        {/* League buttons */}
        <div
          role="group"
          aria-label={t("chooseLeague")}
          className="mb-8 flex flex-wrap justify-center gap-3"
        >
          {leagues.map(({ code, label }) => (
            <button
              key={code}
              type="button"
              onClick={() => setLeague(code)}
              // Tells screen readers which league is selected.
              aria-pressed={league === code}
              className={`rounded-xl px-6 py-3 font-semibold transition ${
                league === code
                  ? "bg-[#155DFB] text-white shadow-md"
                  : "border border-gray-200 bg-white text-gray-700 hover:bg-blue-50"
              }`}
            >
              {t(label)}
            </button>
          ))}
        </div>

        {/* Standings Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
          {/* Message while loading or after an error, table when it is ready. */}
          {loading || failed ? (
            <StandingsStatus
              failed={failed}
              loadingText={t("loading")}
              errorText={t("error")}
              retryText={t("retry")}
              onRetry={retry}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start">
                <thead className="bg-gray-50 text-sm text-gray-500 md:text-base">
                  <tr>
                    <th className="px-3 py-5 text-start md:px-8">#</th>
                    <th className="px-3 py-5 text-start md:px-8">{t("team")}</th>
                    <th className="px-3 py-5 text-center md:px-8">{t("played")}</th>
                    {/* Hidden on phones, so the points fit on the screen. */}
                    <th className="hidden px-3 py-5 text-center sm:table-cell md:px-8">{t("won")}</th>
                    <th className="px-3 py-5 text-center md:px-8">{t("points")}</th>
                  </tr>
                </thead>

                <tbody>
                  {/* Keep only the first 10 teams. */}
                  {teams.slice(0, TEAMS_SHOWN).map((team) => (
                    <tr
                      // The id is unique, two teams can have the same position.
                      key={team.teamId}
                      className="border-t border-gray-100 text-base transition hover:bg-gray-50 md:text-lg"
                    >
                      <td className="px-3 py-5 font-bold text-[#155DFB] md:px-8">
                        {team.position}
                      </td>

                      <td className="px-3 py-5 font-semibold text-[#111827] md:px-8">
                        <div className="flex items-center gap-3 md:gap-4">
                          {/* Club logo, bigger on large screens. */}
                          <TeamLogo
                            name={team.name}
                            crest={team.crest}
                            className="h-8 w-8 md:h-12 md:w-12"
                          />
                          {team.name}
                        </div>
                      </td>

                      <td className="px-3 py-5 text-center text-gray-600 md:px-8">
                        {team.played}
                      </td>

                      <td className="hidden px-3 py-5 text-center text-gray-600 sm:table-cell md:px-8">
                        {team.won}
                      </td>

                      <td className="px-3 py-5 text-center font-bold text-[#111827] md:px-8">
                        {team.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* View Full Standings */}
        <div className="mt-8 text-center">
          <a
            href="/standings"
            className="inline-block rounded-lg bg-[#155DFB] px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            {t("viewFull")}
          </a>
        </div>

      </div>
    </section>
  );
}
