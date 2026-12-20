
import type {MatchesResponse} from "@/types/matches";

export async function getMatches( signal?:AbortSignal ) : Promise<MatchesResponse> {

    const response = await fetch("/api/matches",{
        method: 'Get',
        signal,
    });

    if (!response.ok) {
        throw new Error(
            `Failed to fetch matches: ${response.status}`
        );
    }

    return await response.json();
}