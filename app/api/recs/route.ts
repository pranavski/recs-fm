import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { SpotifyAuthError, recentlyPlayed, topArtists, topTracks } from "@/lib/spotify";
import { generateRecommendations } from "@/lib/claude";
import { insertRecommendationSet, insertSnapshot } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }

  try {
    const [tracks, artists, recent] = await Promise.all([
      topTracks("medium_term", 30),
      topArtists("medium_term", 30),
      recentlyPlayed(30),
    ]);

    const snapshotId = await insertSnapshot({
      userId: session.spotifyUserId,
      topTracks: tracks,
      topArtists: artists,
      recent,
    });

    const result = await generateRecommendations({
      topTracks: tracks,
      topArtists: artists,
      recent,
    });

    const id = await insertRecommendationSet({
      userId: session.spotifyUserId,
      snapshotId,
      model: "claude-opus-4-7",
      result,
    });

    return NextResponse.json({ id, ...result });
  } catch (err) {
    if (err instanceof SpotifyAuthError) {
      return NextResponse.json({ error: "spotify_auth" }, { status: 401 });
    }
    console.error("recs generation failed", err);
    return NextResponse.json({ error: "generation_failed" }, { status: 500 });
  }
}
