import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";
import type { SpotifyArtist, SpotifyTrack, RecentPlay } from "./spotify";
import type { RecommendationSet } from "./claude";

let cached: SupabaseClient | null = null;

function db(): SupabaseClient {
  if (cached) return cached;
  cached = createClient(env().NEXT_PUBLIC_SUPABASE_URL, env().SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

export async function upsertUser(u: {
  spotifyUserId: string;
  displayName: string | null;
  email: string | null;
}): Promise<void> {
  const { error } = await db()
    .from("users")
    .upsert(
      {
        spotify_user_id: u.spotifyUserId,
        display_name: u.displayName,
        email: u.email,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "spotify_user_id" },
    );
  if (error) throw new Error(`upsertUser: ${error.message}`);
}

export async function insertSnapshot(row: {
  userId: string;
  topTracks: SpotifyTrack[];
  topArtists: SpotifyArtist[];
  recent: RecentPlay[];
}): Promise<string> {
  const { data, error } = await db()
    .from("listening_snapshots")
    .insert({
      user_id: row.userId,
      top_tracks: row.topTracks,
      top_artists: row.topArtists,
      recent: row.recent,
    })
    .select("id")
    .single();
  if (error) throw new Error(`insertSnapshot: ${error.message}`);
  return data.id as string;
}

export async function insertRecommendationSet(row: {
  userId: string;
  snapshotId: string;
  model: string;
  result: RecommendationSet;
}): Promise<string> {
  const { data, error } = await db()
    .from("recommendation_sets")
    .insert({
      user_id: row.userId,
      snapshot_id: row.snapshotId,
      model: row.model,
      taste_summary: row.result.tasteSummary,
      recommendations: row.result.recommendations,
    })
    .select("id")
    .single();
  if (error) throw new Error(`insertRecommendationSet: ${error.message}`);
  return data.id as string;
}

export type StoredRecommendationSet = {
  id: string;
  createdAt: string;
  model: string;
  tasteSummary: string;
  recommendations: RecommendationSet["recommendations"];
};

export async function latestRecommendationSet(
  userId: string,
): Promise<StoredRecommendationSet | null> {
  const { data, error } = await db()
    .from("recommendation_sets")
    .select("id, created_at, model, taste_summary, recommendations")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`latestRecommendationSet: ${error.message}`);
  if (!data) return null;
  return {
    id: data.id,
    createdAt: data.created_at,
    model: data.model,
    tasteSummary: data.taste_summary,
    recommendations: data.recommendations,
  };
}
