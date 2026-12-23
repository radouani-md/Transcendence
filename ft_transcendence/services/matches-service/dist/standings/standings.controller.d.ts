import { StandingsService } from './standings.service.js';
export declare class StandingsController {
    private readonly standingsService;
    constructor(standingsService: StandingsService);
    getStandings(competition?: unknown): Promise<import("./standings.types.js").StandingsResponse>;
}
