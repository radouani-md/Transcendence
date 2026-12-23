// FEAT-03: Premier League, La Liga and Champions League.
export const COMPETITION_CODES = ['PL', 'PD', 'CL'] as const;

// Type with only these three values.
export type CompetitionCode = (typeof COMPETITION_CODES)[number];

// One line of the table, same names as in the frontend.
export type StandingTeam = {
  // Rank.
  position: number;
  // Id of the team.
  teamId: number;
  // Name.
  name: string;
  // Logo of the team.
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
  // Difference.
  goalDifference: number;
  // Points.
  points: number;
};

// What our route returns.
export type StandingsResponse = {
  // Name and logo of the competition.
  competition: { code: string; name: string; emblem: string | null };
  // Current match day.
  matchweek: number | null;
  // Date of the last update.
  updatedAt: string;
  // One table per group.
  tables: { group: string | null; teams: StandingTeam[] }[];
};

// What the football API returns (only the fields we use).
export type UpstreamStandings = {
  // Name and logo of the competition.
  competition: { code: string; name: string; emblem: string | null };
  // Current season.
  season: { currentMatchday: number | null } | null;
  // All tables of the competition.
  standings: {
    // TOTAL, HOME or AWAY.
    type: string;
    // Group name, or null.
    group: string | null;
    // Lines of the table.
    table: {
      // Rank.
      position: number;
      // Team information.
      team: {
        // Team id.
        id: number;
        // Name.
        name: string;
        // Short name.
        shortName: string | null;
        // Logo of the team.
        crest: string | null;
      };
      // Matches played.
      playedGames: number;
      // Wins.
      won: number;
      // Draws.
      draw: number;
      // Losses.
      lost: number;
      // Goals scored.
      goalsFor: number;
      // Goals conceded.
      goalsAgainst: number;
      // Difference.
      goalDifference: number;
      // Points.
      points: number;
    }[];
  }[];
};
