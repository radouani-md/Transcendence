import { ConfigService } from '@nestjs/config';
import type { CompetitionCode, StandingsResponse } from './standings.types.js';
export declare class StandingsService {
    private readonly config;
    private readonly logger;
    private readonly cache;
    private readonly pending;
    constructor(config: ConfigService);
    getStandings(code: CompetitionCode): Promise<StandingsResponse>;
    private load;
    private fetchStandings;
}
