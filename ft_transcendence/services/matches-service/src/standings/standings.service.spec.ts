// Expected error.
import { BadGatewayException } from '@nestjs/common';
// Type for the fake configuration.
import type { ConfigService } from '@nestjs/config';
// Class under test.
import { StandingsService } from './standings.service.js';

// One fake line of the football API.
const table = [
  {
    position: 1,
    team: { id: 57, name: 'Arsenal FC', shortName: 'Arsenal', crest: null },
    playedGames: 16,
    won: 11,
    draw: 4,
    lost: 1,
    goalsFor: 28,
    goalsAgainst: 14,
    goalDifference: 14,
    points: 37,
  },
];

// Fake answer of the football API.
const upstream = {
  competition: { code: 'PL', name: 'Premier League', emblem: null },
  season: { currentMatchday: 16 },
  standings: [
    // The only table we want.
    { type: 'TOTAL', group: null, table },
    // Must be ignored.
    { type: 'HOME', group: null, table },
  ],
};

describe('StandingsService', () => {
  // Replaces the real network call.
  const fetchMock = vi.fn();
  // New service for each test.
  let service: StandingsService;

  // Runs before each test.
  beforeEach(() => {
    // Lets us move the clock.
    vi.useFakeTimers();
    // No real call to the API.
    vi.stubGlobal('fetch', fetchMock);
    // Forget the calls of the previous test.
    fetchMock.mockReset();
    // Answer with the fake data.
    fetchMock.mockImplementation(async () => Response.json(upstream));
    // Service with a fake configuration.
    service = new StandingsService({
      // Any value is fine.
      getOrThrow: () => 'value',
    } as unknown as ConfigService);
  });

  // Runs after each test.
  afterEach(() => {
    // Give the real clock back.
    vi.useRealTimers();
    // Give the real fetch back.
    vi.unstubAllGlobals();
  });

  // Checks the format.
  it('returns only the overall table in the shape used by the page', async () => {
    // Load the table.
    const result = await service.getStandings('PL');

    // Match day is copied.
    expect(result.matchweek).toBe(16);
    // The HOME table was removed.
    expect(result.tables).toHaveLength(1);
    // Fields were renamed for the page.
    expect(result.tables[0].teams[0]).toMatchObject({
      name: 'Arsenal',
      played: 16,
      drawn: 4,
      points: 37,
    });
  });

  // Checks the cache and the shared call.
  it('calls the football API once for parallel and repeated requests', async () => {
    // Two visitors at the same time.
    await Promise.all([service.getStandings('PL'), service.getStandings('PL')]);
    await service.getStandings('PL');

    // Only one real call.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  // Checks the old table after an error.
  it('serves the last table when a refresh fails', async () => {
    // First table, saved in the cache.
    const first = await service.getStandings('PL');
    // 6 minutes later the cache is too old.
    vi.advanceTimersByTime(6 * 60 * 1000);
    // The API refuses.
    fetchMock.mockResolvedValue(new Response(null, { status: 429 }));

    // We still get the first table.
    await expect(service.getStandings('PL')).resolves.toEqual(first);
    // A new call was really tried.
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  // Checks the error without cache.
  it('answers 502 when there is nothing cached', async () => {
    // The API is broken.
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));

    // No table saved, so an error is expected.
    await expect(service.getStandings('PL')).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });
});
