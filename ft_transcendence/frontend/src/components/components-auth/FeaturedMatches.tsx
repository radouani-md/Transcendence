
const matches = [
  {
    id: 1,
    competition: "Premier League",
    homeTeam: "Manchester City",
    awayTeam: "Liverpool",
    date: "Upcoming match",
    time: "Time TBA",
  },
  {
    id: 2,
    competition: "La Liga",
    homeTeam: "Real Madrid",
    awayTeam: "Barcelona",
    date: "Upcoming match",
    time: "Time TBA",
  },
  {
    id: 3,
    competition: "Champions League",
    homeTeam: "Bayern Munich",
    awayTeam: "PSG",
    date: "Upcoming match",
    time: "Time TBA",
  },
];

export default function FeaturedMatches() {
  return (
    <section
      id="featured-matches"
      className="bg-gray-50 px-6 py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#155DFB]">
            Stay in the Game
          </p>

          <h2 className="text-3xl font-extrabold text-[#111827] md:text-4xl">
            Featured Matches
          </h2>

          <p className="mt-4 text-gray-500">
            Don't miss the biggest matchups in football.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <div
              key={match.id}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-500">
                  {match.competition}
                </span>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#155DFB]">
                  Upcoming
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-lg font-bold text-gray-500">
                    {match.homeTeam.slice(0, 1)}
                  </div>
                  <p className="font-bold text-[#111827]">
                    {match.homeTeam}
                  </p>
                </div>

                <span className="text-lg font-extrabold text-[#F97316]">
                  VS
                </span>

                <div className="flex-1 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-lg font-bold text-gray-500">
                    {match.awayTeam.slice(0, 1)}
                  </div>
                  <p className="font-bold text-[#111827]">
                    {match.awayTeam}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-4 text-center">
                <p className="text-sm font-medium text-gray-700">
                  {match.date}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {match.time}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
