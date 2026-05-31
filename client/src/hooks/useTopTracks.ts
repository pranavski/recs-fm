import { useCallback } from 'react';
import { getTopTracks } from '../services/spotifyService';
import type {
  SpotifyPaging,
  SpotifyTimeRange,
  SpotifyTrack,
} from '../types/spotify';
import { useSpotifyQuery, type QueryState } from './useSpotifyQuery';

interface Params {
  readonly timeRange?: SpotifyTimeRange;
  readonly limit?: number;
}

export function useTopTracks({
  timeRange = 'medium_term',
  limit = 20,
}: Params = {}): QueryState<SpotifyPaging<SpotifyTrack>> {
  const queryFn = useCallback(
    ({ token, signal }: { token: string; signal: AbortSignal }) =>
      getTopTracks({ token, timeRange, limit, signal }),
    [timeRange, limit],
  );
  return useSpotifyQuery(queryFn, [timeRange, limit]);
}
