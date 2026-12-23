export declare const COMPETITION_CODES: readonly ["PL", "PD", "CL"];
export type CompetitionCode = (typeof COMPETITION_CODES)[number];
export type StandingTeam = {
    position: number;
    teamId: number;
    name: string;
    crest: string | null;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
};
export type StandingsResponse = {
    competition: {
        code: string;
        name: string;
        emblem: string | null;
    };
    matchweek: number | null;
    updatedAt: string;
    tables: {
        group: string | null;
        teams: StandingTeam[];
    }[];
};
export type UpstreamStandings = {
    competition: {
        code: string;
        name: string;
        emblem: string | null;
    };
    season: {
        currentMatchday: number | null;
    } | null;
    standings: {
        type: string;
        group: string | null;
        table: {
            position: number;
            team: {
                id: number;
                name: string;
                shortName: string | null;
                crest: string | null;
            };
            playedGames: number;
            won: number;
            draw: number;
            lost: number;
            goalsFor: number;
            goalsAgainst: number;
            goalDifference: number;
            points: number;
        }[];
    }[];
};
