// Leagues that the standings API accepts.
export type LeagueCode = "PL" | "PD";

// One line of the table.
export type StandingTeam = {
  // Rank.
  position: number;
  // Id of the team in the football API.
  teamId: number;
  // Short name of the team.
  name: string;
  // Address of the club logo, or null.
  crest: string | null;
  // Matches played.
  played: number;
  // Wins.
  won: number;
  // Draws.
  drawn: number;
  // Losses.
  lost: number;
  // Goals scored.
  goalsFor: number;
  // Goals conceded.
  goalsAgainst: number;
  // Goals scored minus goals conceded.
  goalDifference: number;
  // Points.
  points: number;
};

// Answer of GET /api/standings.
export type StandingsResponse = {
  // Name and logo of the league.
  competition: { code: string; name: string; emblem: string | null };
  // Current match day, or null when the season has not started.
  matchweek: number | null;
  // Date of the last update.
  updatedAt: string;
  // A league has one table, so we read the first one.
  tables: { group: string | null; teams: StandingTeam[] }[];
};