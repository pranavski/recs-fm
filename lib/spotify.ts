import { z } from "zod";
import { env } from "./env";
import { getSession, setSession, type Session } from "./session";

const API = "https://api.spotify.com/v1";

const artistRefSchema = z.object({
  id: z.string(),
  name: z.string(),
});

const imageSchema = z.object({
  url: z.string(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
});

const trackSchema = z.object({
  id: z.string(),
  name: z.string(),
  popularity: z.number(),
  duration_ms: z.number(),
  explicit: z.boolean(),
  album: z.object({
    id: z.string(),
    name: z.string(),
    release_date: z.string(),
    images: z.array(imageSchema),
  }),
  artists: z.array(artistRefSchema),
  external_urls: z.object({ spotify: z.string() }),
});

const artistSchema = z.object({
  id: z.string(),
  name: z.string(),
  genres: z.array(z.string()),
  popularity: z.number(),
  images: z.array(imageSchema),
  external_urls: z.object({ spotify: z.string() }),
});

const userSchema = z.object({
  id: z.string(),
  display_name: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  images: z.array(imageSchema).optional(),
});

const pageSchema = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item) });

const recentPlaySchema = z.object({
  track: trackSchema,
  played_at: z.string(),
});

export type SpotifyTrack = z.infer<typeof trackSchema>;
export type SpotifyArtist = z.infer<typeof artistSchema>;
export type SpotifyUser = z.infer<typeof userSchema>;
export type RecentPlay = z.infer<typeof recentPlaySchema>;

async function refreshAccessToken(session: Session): Promise<Session> {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(
        `${env().SPOTIFY_CLIENT_ID}:${env().SPOTIFY_CLIENT_SECRET}`,
      ).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: session.refreshToken,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new SpotifyAuthError("refresh failed");
  const json = (await res.json()) as {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
  };
  const next: Session = {
    ...session,
    accessToken: json.access_token,
    refreshToken: json.refresh_token ?? session.refreshToken,
    expiresAt: Date.now() + json.expires_in * 1000,
  };
  await setSession(next);
  return next;
}

export class SpotifyAuthError extends Error {}

async function currentAccessToken(): Promise<string> {
  const session = await getSession();
  if (!session) throw new SpotifyAuthError("no session");
  if (session.expiresAt > Date.now() + 60_000) return session.accessToken;
  const refreshed = await refreshAccessToken(session);
  return refreshed.accessToken;
}

async function spotifyGet<T>(schema: z.ZodType<T>, path: string): Promise<T> {
  const token = await currentAccessToken();
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401) throw new SpotifyAuthError("unauthorized");
  if (!res.ok) throw new Error(`Spotify ${res.status} on ${path}`);
  return schema.parse(await res.json());
}

export async function fetchCurrentUser(accessToken: string): Promise<SpotifyUser> {
  const res = await fetch(`${API}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Spotify /me failed: ${res.status}`);
  return userSchema.parse(await res.json());
}

export type TimeRange = "short_term" | "medium_term" | "long_term";

export function topTracks(range: TimeRange = "medium_term", limit = 30) {
  return spotifyGet(pageSchema(trackSchema), `/me/top/tracks?time_range=${range}&limit=${limit}`).then(
    (p) => p.items,
  );
}

export function topArtists(range: TimeRange = "medium_term", limit = 30) {
  return spotifyGet(pageSchema(artistSchema), `/me/top/artists?time_range=${range}&limit=${limit}`).then(
    (p) => p.items,
  );
}

export function recentlyPlayed(limit = 30) {
  return spotifyGet(pageSchema(recentPlaySchema), `/me/player/recently-played?limit=${limit}`).then(
    (p) => p.items,
  );
}
