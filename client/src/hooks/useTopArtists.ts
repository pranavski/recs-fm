import { useCallback } from 'react';
import { getTopArtists } from '../services/spotifyService';
import type {
  SpotifyArtist,
  SpotifyPaging,
  SpotifyTimeRange,
} from '../types/spotify';
import { useSpotifyQuery, type QueryState } from './useSpotifyQuery';

interface Params {
  readonly timeRange?: SpotifyTimeRange;
  readonly limit?: number;
}

export function useTopArtists({
  timeRange = 'medium_term',
  limit = 20,
}: Params = {}): QueryState<SpotifyPaging<SpotifyArtist>> {
  const queryFn = useCallback(
    ({ token, signal }: { token: string; signal: AbortSignal }) =>
      getTopArtists({ token, timeRange, limit, signal }),
    [timeRange, limit],
  );
  return useSpotifyQuery(queryFn, [timeRange, limit]);
}
