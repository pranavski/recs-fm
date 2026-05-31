import type {
  SpotifyApiError,
  SpotifyArtist,
  SpotifyPaging,
  SpotifyTimeRange,
  SpotifyTrack,
} from '../types/spotify';

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

export class SpotifyApiClientError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'SpotifyApiClientError';
    this.status = status;
  }
}

interface RequestOptions {
  readonly token: string;
  readonly signal?: AbortSignal;
}

async function spotifyFetch<T>(
  path: string,
  { token, signal }: RequestOptions,
): Promise<T> {
  const response = await fetch(`${SPOTIFY_API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | SpotifyApiError
      | null;
    const message = body?.error?.message ?? response.statusText;
    throw new SpotifyApiClientError(message, response.status);
  }

  return (await response.json()) as T;
}

interface TopItemsParams {
  readonly token: string;
  readonly timeRange?: SpotifyTimeRange;
  readonly limit?: number;
  readonly signal?: AbortSignal;
}

export function getTopArtists({
  token,
  timeRange = 'medium_term',
  limit = 20,
  signal,
}: TopItemsParams): Promise<SpotifyPaging<SpotifyArtist>> {
  const query = new URLSearchParams({
    time_range: timeRange,
    limit: String(limit),
  });
  return spotifyFetch<SpotifyPaging<SpotifyArtist>>(
    `/me/top/artists?${query.toString()}`,
    { token, signal },
  );
}

export function getTopTracks({
  token,
  timeRange = 'medium_term',
  limit = 20,
  signal,
}: TopItemsParams): Promise<SpotifyPaging<SpotifyTrack>> {
  const query = new URLSearchParams({
    time_range: timeRange,
    limit: String(limit),
  });
  return spotifyFetch<SpotifyPaging<SpotifyTrack>>(
    `/me/top/tracks?${query.toString()}`,
    { token, signal },
  );
}
