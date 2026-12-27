var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var StandingsService_1;
import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
const CACHE_LIFETIME_MS = 5 * 60 * 1000;
const RETRY_DELAY_MS = 30 * 1000;
let StandingsService = StandingsService_1 = class StandingsService {
    config;
    logger = new Logger(StandingsService_1.name);
    cache = new Map();
    pending = new Map();
    constructor(config) {
        this.config = config;
    }
    async getStandings(code) {
        const cached = this.cache.get(code);
        if (cached && cached.refreshAt > Date.now())
            return cached.data;
        let request = this.pending.get(code);
        if (!request) {
            request = this.load(code).finally(() => this.pending.delete(code));
            this.pending.set(code, request);
        }
        return request;
    }
    async load(code) {
        try {
            const data = await this.fetchStandings(code);
            this.cache.set(code, {
                data,
                refreshAt: Date.now() + CACHE_LIFETIME_MS,
            });
            return data;
        }
        catch (error) {
            this.logger.error(`Failed to load ${code} standings`, error);
            const cached = this.cache.get(code);
            if (!cached) {
                throw new BadGatewayException('Failed to fetch standings');
            }
            cached.refreshAt = Date.now() + RETRY_DELAY_MS;
            return cached.data;
        }
    }
    async fetchStandings(code) {
        const apiUrl = this.config.getOrThrow('FOOTBALL_API_URL');
        const response = await fetch(`${apiUrl}/competitions/${code}/standings`, {
            headers: {
                'X-Auth-Token': this.config.getOrThrow('FOOTBALL_API_KEY'),
            },
            signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) {
            throw new Error(`Football API answered ${response.status}`);
        }
        const body = (await response.json());
        return {
            competition: {
                code: body.competition.code,
                name: body.competition.name,
                emblem: body.competition.emblem,
            },
            matchweek: body.season?.currentMatchday ?? null,
            updatedAt: new Date().toISOString(),
            tables: body.standings
                .filter((standing) => standing.type === 'TOTAL')
                .map((standing) => ({
                group: standing.group,
                teams: standing.table.map((row) => ({
                    position: row.position,
                    teamId: row.team.id,
                    name: row.team.shortName ?? row.team.name,
                    crest: row.team.crest,
                    played: row.playedGames,
                    won: row.won,
                    drawn: row.draw,
                    lost: row.lost,
                    goalsFor: row.goalsFor,
                    goalsAgainst: row.goalsAgainst,
                    goalDifference: row.goalDifference,
                    points: row.points,
                })),
            })),
        };
    }
};
StandingsService = StandingsService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], StandingsService);
export { StandingsService };
//# sourceMappingURL=standings.service.js.map