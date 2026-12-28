"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

// Loads the real table from our API.
import { useStandings } from "@/lib/useStandings";
import type { LeagueCode } from "@/types/standings";
import StandingsStatus from "@/components/standings/StandingsStatus";
import TeamLogo from "@/components/standings/TeamLogo";

// Leagues of the page. label and description are names of translations.
const competitions = [
  { code: "PL", label: "premierLeague", description: "premierDescription" },
  { code: "PD", label: "laLiga", description: "laLigaDescription" },
] as const;

export default function StandingsPage() {
  // Premier League is open first.
  const [selectedCompetition, setSelectedCompetition] =
    useState<LeagueCode>("PL");
  // Real table of the selected league.
  const { teams, matchweek, loading, failed, retry } =
    useStandings(selectedCompetition);

  const t = useTranslations("standingsPage");
  const locale = useLocale();
  const isArabic = locale === "ar";

  const currentCompetition = competitions.find(
    (competition) => competition.code === selectedCompetition,
  )!;

  // Not defined while the table is loading.
  const leader = teams[0];

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:py-14"
    >
      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-blue-700 via-blue-600 to-blue-500 px-6 py-10 shadow-lg sm:px-10 sm:py-12">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              {t("badge")}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {t("title")}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              {t("description")}
            </p>
          </div>

          <div className="pointer-events-none absolute -right-10 -top-16 hidden h-64 w-64 rounded-full border-[35px] border-white/10 sm:block" />
          <div className="pointer-events-none absolute -bottom-28 right-24 hidden h-56 w-56 rounded-full border-[25px] border-orange-400/30 sm:block" />
        </div>

        {/* Competition selector */}
        <section className="mt-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {t("chooseCompetition")}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {t("chooseDescription")}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {competitions.map((competition) => (
              <button
                key={competition.code}
                type="button"
                onClick={() => setSelectedCompetition(competition.code)}
                className={`rounded-xl px-5 py-3 text-sm font-semibold transition duration-200 ${
                  selectedCompetition === competition.code
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {t(competition.label)}
              </button>
            ))}
          </div>
        </section>

        {/* Competition information */}
        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-extrabold text-gray-900">
                  {t(currentCompetition.label)}
                </h2>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                  {t("season")}
                </span>
              </div>

              <p className="mt-2 text-sm text-gray-500">
                {t(currentCompetition.description)}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <span className="text-lg font-bold">#</span>
              </div>

              <div>
                <p className="text-xs text-gray-500">{t("currentStage")}</p>
                <p className="font-bold text-gray-900">
                  {t("matchweek")} {matchweek ?? "-"}
                </p>
              </div>
            </div>
          </div>

          {/* Summary cards */}
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">{t("teamsDisplayed")}</p>
              <p className="mt-2 text-2xl font-extrabold text-gray-900">
                {/* A dash is shown until the table is loaded. */}
                {teams.length || "-"}
              </p>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">{t("currentLeader")}</p>
              <p className="mt-2 truncate text-xl font-extrabold text-gray-900">
                {leader?.name ?? "-"}
              </p>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">{t("leaderPoints")}</p>
              <p className="mt-2 text-2xl font-extrabold text-blue-600">
                {leader?.points ?? "-"}
              </p>
            </div>
          </div>
        </section>

        {/* Standings table */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:p-7">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {t("leagueTable")}
              </h2>
              <p className="mt-1 text-sm text-gray-500">{t("performance")}</p>
            </div>

            <span className="w-fit rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-600">
              {teams.length || "-"} {t("clubs")}
            </span>
          </div>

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
            <table className="w-full min-w-187.5 text-start">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-bold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">{t("team")}</th>
                  <th className="px-4 py-4 text-center">{t("played")}</th>
                  <th className="px-4 py-4 text-center">{t("won")}</th>
                  <th className="px-4 py-4 text-center">{t("drawn")}</th>
                  <th className="px-4 py-4 text-center">{t("lost")}</th>
                  <th className="px-4 py-4 text-center">{t("goalsFor")}</th>
                  <th className="px-4 py-4 text-center">{t("goalsAgainst")}</th>
                  <th className="px-4 py-4 text-center">
                    {t("goalDifference")}
                  </th>
                  <th className="px-5 py-4 text-center">{t("points")}</th>
                </tr>
              </thead>

              <tbody>
                {teams.map((team) => (
                  <tr
                    // The id is unique, two teams can have the same position.
                    key={team.teamId}
                    className="border-b border-gray-100 transition hover:bg-blue-50/60"
                  >
                    <td className="px-5 py-4">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${
                          team.position === 1
                            ? "bg-orange-100 text-orange-700"
                            : team.position <= 4
                              ? "bg-blue-100 text-blue-700"
                              : team.position <= 6
                                ? "bg-orange-50 text-orange-600"
                                : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {team.position}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {/* Club logo instead of the two letters. */}
                        <TeamLogo
                          name={team.name}
                          crest={team.crest}
                          className="h-10 w-10"
                        />

                        <span className="whitespace-nowrap text-sm font-semibold text-gray-900">
                          {team.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-center text-sm text-gray-600">{team.played}</td>
                    <td className="px-4 py-4 text-center text-sm text-gray-600">{team.won}</td>
                    <td className="px-4 py-4 text-center text-sm text-gray-600">{team.drawn}</td>
                    <td className="px-4 py-4 text-center text-sm text-gray-600">{team.lost}</td>
                    <td className="px-4 py-4 text-center text-sm text-gray-600">{team.goalsFor}</td>
                    <td className="px-4 py-4 text-center text-sm text-gray-600">{team.goalsAgainst}</td>

                    <td className="px-4 py-4 text-center text-sm font-semibold text-gray-700">
                      {team.goalDifference > 0 ? "+" : ""}
                      {team.goalDifference}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-extrabold text-blue-700">
                        {team.points}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}

          {/* Table legend */}
          <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-gray-100 bg-gray-50 px-5 py-4">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-orange-400" />
              <span className="text-xs text-gray-600">{t("firstPlace")}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-blue-500" />
              <span className="text-xs text-gray-600">{t("positions24")}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-orange-200" />
              <span className="text-xs text-gray-600">{t("positions56")}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-gray-300" />
              <span className="text-xs text-gray-600">
                {t("otherPositions")}
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}