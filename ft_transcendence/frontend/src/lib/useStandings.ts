import { useEffect, useState } from "react";
// Call to our API.
import { getStandings } from "@/lib/api/standings";
import type { LeagueCode, StandingsResponse } from "@/types/standings";

// Loads the table of a league, used by the landing page and the standings page.
export function useStandings(league: LeagueCode) {
  // Goes up by one each time the visitor clicks on "try again".
  const [attempt, setAttempt] = useState(0);
  // Last finished request. data is null when it failed.
  const [result, setResult] = useState<{
    key: string;
    data: StandingsResponse | null;
  } | null>(null);

  // Name of the request we want now.
  const key = `${league}:${attempt}`;

  // Runs again when the league or the attempt changes.
  useEffect(() => {
    // Used to cancel the request if the visitor changes league or leaves.
    const controller = new AbortController();

    getStandings(league, controller.signal)
      // Success: keep the table.
      .then((data) => setResult({ key, data }))
      .catch(() => {
        // A cancelled request is not an error.
        if (!controller.signal.aborted) setResult({ key, data: null });
      });

    // Cancel the old request.
    return () => controller.abort();
  }, [league, key]);

  // True while the answer of the wanted request is not here.
  const loading = result?.key !== key;
  // Never show the table of the previous league.
  const data = loading ? null : result.data;

  return {
    loading,
    // Finished, but without a table.
    failed: !loading && !data,
    matchweek: data?.matchweek ?? null,
    // Lines of the table, empty while loading.
    teams: data?.tables[0]?.teams ?? [],
    // Start a new request.
    retry: () => setAttempt((value) => value + 1),
  };
}