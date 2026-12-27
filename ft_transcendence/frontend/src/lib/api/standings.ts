// Types of the league and of the answer.
import type { LeagueCode, StandingsResponse } from "@/types/standings";

// Get the real table of one league.
export async function getStandings(
  // PL or PD.
  league: LeagueCode,
  // Lets the page cancel the request.
  signal?: AbortSignal,
): Promise<StandingsResponse> {
  // nginx sends this address to the matches service.
  const response = await fetch(`/api/standings?competition=${league}`, {
    signal,
  });

  // The API refused or is down.
  if (!response.ok) {
    // The hook below shows the error message.
    throw new Error(`Failed to fetch standings: ${response.status}`);
  }

  // Give the table to the page.
  return await response.json();
}