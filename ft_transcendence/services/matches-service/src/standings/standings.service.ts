// Nest tools.
import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
// Reads the environment variables.
import { ConfigService } from '@nestjs/config';
import type {
  CompetitionCode,
  StandingsResponse,
  UpstreamStandings,
} from './standings.types.js';

// Keep a table for 5 minutes, the football API limits the number of calls.
const CACHE_LIFETIME_MS = 5 * 60 * 1000;
// After an error, wait 30 seconds before a new try.
const RETRY_DELAY_MS = 30 * 1000;

// Nest can give this service to the controller.
@Injectable()
// FEAT-03: loads the standings and keeps them in memory.
export class StandingsService {
  // Logger with the name of this class.
  private readonly logger = new Logger(StandingsService.name);
  // Last table of each competition.
  private readonly cache = new Map<
    CompetitionCode,
    // The table and the date of the next update.
    { data: StandingsResponse; refreshAt: number }
  >();
  // Calls in progress, shared by the visitors who arrive together.
  private readonly pending = new Map<
    CompetitionCode,
    Promise<StandingsResponse>
  >();

  // Configuration injected by Nest.
  constructor(private readonly config: ConfigService) {}

  // Return the table of one competition.
  async getStandings(code: CompetitionCode): Promise<StandingsResponse> {
    // Table saved before, if any.
    const cached = this.cache.get(code);
    // Still fresh: no call needed.
    if (cached && cached.refreshAt > Date.now()) return cached.data;

    // Is somebody already loading it?
    let request = this.pending.get(code);
    // No: start the call.
    if (!request) {
      // Forget the call when it is finished.
      request = this.load(code).finally(() => this.pending.delete(code));
      // Share it with the next visitors.
      this.pending.set(code, request);
    }

    // Everybody waits for the same call.
    return request;
  }

  // Load the table, or use the old one if the API fails.
  private async load(code: CompetitionCode): Promise<StandingsResponse> {
    try {
      // Call the football API.
      const data = await this.fetchStandings(code);
      // Save the result.
      this.cache.set(code, {
        data,
        // Date of the next update.
        refreshAt: Date.now() + CACHE_LIFETIME_MS,
      });
      // Fresh table.
      return data;
    } catch (error) {
      // Keep the error in the logs.
      this.logger.error(`Failed to load ${code} standings`, error);

      // Table saved before, if any.
      const cached = this.cache.get(code);
      // Nothing to show.
      if (!cached) {
        // Answer 502.
        throw new BadGatewayException('Failed to fetch standings');
      }

      // Try again in 30 seconds.
      cached.refreshAt = Date.now() + RETRY_DELAY_MS;
      // An old table is better than an error.
      return cached.data;
    }
  }

  // Real call to the football API.
  private async fetchStandings(
    code: CompetitionCode,
  ): Promise<StandingsResponse> {
    // Address from .env.
    const apiUrl = this.config.getOrThrow<string>('FOOTBALL_API_URL');
    // Ask for the table of this competition.
    const response = await fetch(`${apiUrl}/competitions/${code}/standings`, {
      headers: {
        // Secret key of the API.
        'X-Auth-Token': this.config.getOrThrow<string>('FOOTBALL_API_KEY'),
      },
      // Give up after 8 seconds.
      signal: AbortSignal.timeout(8000),
    });

    // The API refused, for example too many calls.
    if (!response.ok) {
      // Handled in load().
      throw new Error(`Football API answered ${response.status}`);
    }

    // Raw answer of the API.
    const body = (await response.json()) as UpstreamStandings;

    return {
      // Name and logo of the competition.
      competition: {
        code: body.competition.code,
        name: body.competition.name,
        emblem: body.competition.emblem,
      },
      // Current match day.
      matchweek: body.season?.currentMatchday ?? null,
      // Date of this update.
      updatedAt: new Date().toISOString(),
      // A competition can have several tables (groups).
      tables: body.standings
        // Keep the general table, not the home and away ones.
        .filter((standing) => standing.type === 'TOTAL')
        // Change to our own format.
        .map((standing) => ({
          // Group name, or null.
          group: standing.group,
          // Same field names as the standings page.
          teams: standing.table.map((row) => ({
            // Rank.
            position: row.position,
            // Id of the team.
            teamId: row.team.id,
            // Short name if there is one.
            name: row.team.shortName ?? row.team.name,
            // Logo of the team.
            crest: row.team.crest,
            // Matches played.
            played: row.playedGames,
            // Wins.
            won: row.won,
            // Draws.
            drawn: row.draw,
            // Losses.
            lost: row.lost,
            // Goals scored.
            goalsFor: row.goalsFor,
            // Goals conceded.
            goalsAgainst: row.goalsAgainst,
            // Difference.
            goalDifference: row.goalDifference,
            // Points.
            points: row.points,
          })),
        })),
    };
  }
}
