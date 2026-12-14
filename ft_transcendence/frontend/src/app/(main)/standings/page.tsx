"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

type Team = {
  position: number;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

const premierLeagueTeams: Team[] = [
  {
    position: 1,
    name: "Arsenal",
    played: 12,
    won: 9,
    drawn: 2,
    lost: 1,
    goalsFor: 24,
    goalsAgainst: 8,
    goalDifference: 16,
    points: 29,
  },
  {
    position: 2,
    name: "Manchester City",
    played: 12,
    won: 8,
    drawn: 2,
    lost: 2,
    goalsFor: 28,
    goalsAgainst: 12,
    goalDifference: 16,
    points: 26,
  },
  {
    position: 3,
    name: "Liverpool",
    played: 12,
    won: 7,
    drawn: 3,
    lost: 2,
    goalsFor: 25,
    goalsAgainst: 14,
    goalDifference: 11,
    points: 24,
  },
  {
    position: 4,
    name: "Chelsea",
    played: 12,
    won: 7,
    drawn: 2,
    lost: 3,
    goalsFor: 23,
    goalsAgainst: 15,
    goalDifference: 8,
    points: 23,
  },
  {
    position: 5,
    name: "Tottenham",
    played: 12,
    won: 6,
    drawn: 3,
    lost: 3,
    goalsFor: 21,
    goalsAgainst: 16,
    goalDifference: 5,
    points: 21,
  },
  {
    position: 6,
    name: "Manchester United",
    played: 12,
    won: 6,
    drawn: 2,
    lost: 4,
    goalsFor: 20,
    goalsAgainst: 18,
    goalDifference: 2,
    points: 20,
  },
  {
    position: 7,
    name: "Newcastle United",
    played: 12,
    won: 5,
    drawn: 4,
    lost: 3,
    goalsFor: 19,
    goalsAgainst: 17,
    goalDifference: 2,
    points: 19,
  },
  {
    position: 8,
    name: "Aston Villa",
    played: 12,
    won: 5,
    drawn: 4,
    lost: 3,
    goalsFor: 18,
    goalsAgainst: 16,
    goalDifference: 2,
    points: 19,
  },
];

const laLigaTeams: Team[] = [
  {
    position: 1,
    name: "Real Madrid",
    played: 12,
    won: 9,
    drawn: 2,
    lost: 1,
    goalsFor: 27,
    goalsAgainst: 10,
    goalDifference: 17,
    points: 29,
  },
  {
    position: 2,
    name: "Barcelona",
    played: 12,
    won: 8,
    drawn: 3,
    lost: 1,
    goalsFor: 26,
    goalsAgainst: 11,
    goalDifference: 15,
    points: 27,
  },
  {
    position: 3,
    name: "Atletico Madrid",
    played: 12,
    won: 7,
    drawn: 3,
    lost: 2,
    goalsFor: 20,
    goalsAgainst: 10,
    goalDifference: 10,
    points: 24,
  },
  {
    position: 4,
    name: "Girona",
    played: 12,
    won: 7,
    drawn: 2,
    lost: 3,
    goalsFor: 22,
    goalsAgainst: 14,
    goalDifference: 8,
    points: 23,
  },
];

const championsLeagueTeams: Team[] = [
  {
    position: 1,
    name: "Liverpool",
    played: 5,
    won: 5,
    drawn: 0,
    lost: 0,
    goalsFor: 12,
    goalsAgainst: 3,
    goalDifference: 9,
    points: 15,
  },
  {
    position: 2,
    name: "Inter Milan",
    played: 5,
    won: 4,
    drawn: 1,
    lost: 0,
    goalsFor: 10,
    goalsAgainst: 4,
    goalDifference: 6,
    points: 13,
  },
  {
    position: 3,
    name: "Bayern Munich",
    played: 5,
    won: 4,
    drawn: 0,
    lost: 1,
    goalsFor: 11,
    goalsAgainst: 5,
    goalDifference: 6,
    points: 12,
  },
  {
    position: 4,
    name: "Real Madrid",
    played: 5,
    won: 3,
    drawn: 1,
    lost: 1,
    goalsFor: 9,
    goalsAgainst: 5,
    goalDifference: 4,
    points: 10,
  },
];

const competitions = [
  {
    name: "Premier League",
    shortName: "Premier League",
    matchweek: 12,
    teams: premierLeagueTeams,
    description: "England's top-flight football competition",
  },
  {
    name: "La Liga",
    shortName: "La Liga",
    matchweek: 12,
    teams: laLigaTeams,
    description: "Spain's top-flight football competition",
  },
  {
    name: "Champions League",
    shortName: "Champions League",
    matchweek: 5,
    teams: championsLeagueTeams,
    description: "Europe's premier club football competition",
  },
];

export default function StandingsPage() {
  const [selectedCompetition, setSelectedCompetition] =
    useState("Premier League");

  const t = useTranslations("standingsPage");

  const currentCompetition = competitions.find(
    (competition) => competition.name === selectedCompetition,
  )!;

  const teams = currentCompetition.teams;
  const leader = teams[0];

  const competitionTranslations: Record<string, string> = {
    "Premier League": t("premierLeague"),
    "La Liga": t("laLiga"),
    "Champions League": t("championsLeague"),
  };

  const descriptionTranslations: Record<string, string> = {
    "Premier League": t("premierDescription"),
    "La Liga": t("laLigaDescription"),
    "Champions League": t("championsDescription"),
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:py-14">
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
                key={competition.name}
                type="button"
                onClick={() => setSelectedCompetition(competition.name)}
                className={`rounded-xl px-5 py-3 text-sm font-semibold transition duration-200 ${
                  selectedCompetition === competition.name
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {competitionTranslations[competition.name]}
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
                  {competitionTranslations[currentCompetition.name]}
                </h2>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                  {t("season")}
                </span>
              </div>

              <p className="mt-2 text-sm text-gray-500">
                {descriptionTranslations[currentCompetition.name]}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <span className="text-lg font-bold">#</span>
              </div>

              <div>
                <p className="text-xs text-gray-500">{t("currentStage")}</p>

                <p className="font-bold text-gray-900">
                  {t("matchweek")} {currentCompetition.matchweek}
                </p>
              </div>
            </div>
          </div>

          {/* Summary cards */}
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">{t("teamsDisplayed")}</p>

              <p className="mt-2 text-2xl font-extrabold text-gray-900">
                {teams.length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">{t("currentLeader")}</p>

              <p className="mt-2 truncate text-xl font-extrabold text-gray-900">
                {leader.name}
              </p>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">{t("leaderPoints")}</p>

              <p className="mt-2 text-2xl font-extrabold text-blue-600">
                {leader.points}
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
              {teams.length} {t("clubs")}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 text-left">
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
                    key={team.position}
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
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-xs font-extrabold text-blue-700">
                          {team.name.slice(0, 2).toUpperCase()}
                        </div>

                        <span className="whitespace-nowrap text-sm font-semibold text-gray-900">
                          {team.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-center text-sm text-gray-600">
                      {team.played}
                    </td>

                    <td className="px-4 py-4 text-center text-sm text-gray-600">
                      {team.won}
                    </td>

                    <td className="px-4 py-4 text-center text-sm text-gray-600">
                      {team.drawn}
                    </td>

                    <td className="px-4 py-4 text-center text-sm text-gray-600">
                      {team.lost}
                    </td>

                    <td className="px-4 py-4 text-center text-sm text-gray-600">
                      {team.goalsFor}
                    </td>

                    <td className="px-4 py-4 text-center text-sm text-gray-600">
                      {team.goalsAgainst}
                    </td>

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
