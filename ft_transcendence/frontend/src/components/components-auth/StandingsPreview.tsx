
"use client";

import { useTranslations, useLocale } from "next-intl";

const standings = [
  { position: 1, team: "Manchester City", played: 10, won: 8, points: 24 },
  { position: 2, team: "Liverpool", played: 10, won: 7, points: 22 },
  { position: 3, team: "Arsenal", played: 10, won: 7, points: 21 },
  { position: 4, team: "Real Madrid", played: 10, won: 6, points: 19 },
  { position: 5, team: "Barcelona", played: 10, won: 6, points: 18 },
];

export default function StandingsPreview() {
  const t = useTranslations("standingsPreview");
  const language = useLocale();
  const isArabic = language === "ar";

  return (
    <section
      id="standings"
      dir={isArabic ? "rtl" : "ltr"}
      className="bg-white px-6 py-20"
    >
      <div className="mx-auto max-w-5xl">

        {/* Section Heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#155DFB]">
            {t("badge")}
          </p>

          <h2 className="text-3xl font-extrabold text-[#111827] md:text-4xl">
            {t("title")}
          </h2>

          <p className="mt-4 text-gray-500">
            {t("description")}
          </p>
        </div>

        {/* Standings Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-start">
              <thead className="bg-gray-50 text-sm text-gray-500">
                <tr>
                  <th className="px-6 py-4">#</th>
                  <th className="px-6 py-4">{t("team")}</th>
                  <th className="px-6 py-4 text-center">{t("played")}</th>
                  <th className="px-6 py-4 text-center">{t("won")}</th>
                  <th className="px-6 py-4 text-center">{t("points")}</th>
                </tr>
              </thead>

              <tbody>
                {standings.map((team) => (
                  <tr
                    key={team.position}
                    className="border-t border-gray-100 transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 font-bold text-[#155DFB]">
                      {team.position}
                    </td>

                    <td className="px-6 py-4 font-semibold text-[#111827]">
                      {team.team}
                    </td>

                    <td className="px-6 py-4 text-center text-gray-600">
                      {team.played}
                    </td>

                    <td className="px-6 py-4 text-center text-gray-600">
                      {team.won}
                    </td>

                    <td className="px-6 py-4 text-center font-bold text-[#111827]">
                      {team.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
