// Nest tools.
import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
// Standings logic.
import { StandingsService } from './standings.service.js';
// Allowed competitions.
import { COMPETITION_CODES } from './standings.types.js';

// FEAT-03: address of the route.
@Controller('/api/standings')
// Receives the HTTP requests.
export class StandingsController {
  // The service is injected by Nest.
  constructor(private readonly standingsService: StandingsService) {}

  // GET /api/standings?competition=PL
  @Get()
  // Premier League by default.
  getStandings(@Query('competition') competition: unknown = 'PL') {
    // Only accept a code of the list, so nobody can change the called URL.
    const code = COMPETITION_CODES.find((value) => value === competition);

    // Unknown competition.
    if (!code) {
      // Answer 400.
      throw new BadRequestException(
        // Tell the client which values are allowed.
        `competition must be one of: ${COMPETITION_CODES.join(', ')}`,
      );
    }

    // Return the table.
    return this.standingsService.getStandings(code);
  }
}
