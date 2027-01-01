

export type Team = {
    id: number;
    name: string | null;
    shortNmae: string | null;
    crest: string | null;
};

export type Compitition = {
    id: number;
    name: string | null;
    emblem: string | null;
};

export type Score = {
    fullTime:{
        home: number | null;
        away: number | null;
    };
};

export type Match = {
    id: number;
    utcDate: string;
    status: string;
    homeTeam: Team;
    awayTeam: Team;
    competition: Compitition;
    score: Score;
}

export type MatchesResponse = {
    matches: Match[];
};

export type MatchCardProps = {
    match: Match;
};