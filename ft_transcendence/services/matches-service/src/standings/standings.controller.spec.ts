// Expected error.
import { BadRequestException } from '@nestjs/common';
// Class under test.
import { StandingsController } from './standings.controller.js';
import type { StandingsService } from './standings.service.js';

describe('StandingsController', () => {
  // Replaces the real service, so no call is made to the football API.
  const getStandings = vi.fn();
  const controller = new StandingsController({
    getStandings,
  } as unknown as StandingsService);

  // Forget the calls of the previous test.
  beforeEach(() => getStandings.mockReset());

  // The two leagues of the site.
  it.each(['PL', 'PD'])('accepts %s', (code) => {
    controller.getStandings(code);

    expect(getStandings).toHaveBeenCalledWith(code);
  });

  // Champions League was removed, and other values were never allowed.
  it.each(['CL', 'pl', '../matches', ['PL']])('refuses %s', (code) => {
    expect(() => controller.getStandings(code)).toThrow(BadRequestException);
    // The football API is never called with a refused value.
    expect(getStandings).not.toHaveBeenCalled();
  });
});