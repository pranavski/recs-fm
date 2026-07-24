import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { consumeOAuthState, setSession } from "@/lib/session";
import { fetchCurrentUser } from "@/lib/spotify";
import { upsertUser } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const origin = new URL("/", req.url);

  if (error) {
    origin.searchParams.set("auth_error", error);
    return NextResponse.redirect(origin);
  }
  if (!code || !(await consumeOAuthState(state))) {
    origin.searchParams.set("auth_error", "invalid_state");
    return NextResponse.redirect(origin);
  }

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(
        `${env().SPOTIFY_CLIENT_ID}:${env().SPOTIFY_CLIENT_SECRET}`,
      ).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: env().SPOTIFY_REDIRECT_URI,
    }),
    cache: "no-store",
  });

  if (!tokenRes.ok) {
    origin.searchParams.set("auth_error", "token_exchange_failed");
    return NextResponse.redirect(origin);
  }

  const tokenJson = (await tokenRes.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };

  const profile = await fetchCurrentUser(tokenJson.access_token);
  await upsertUser({
    spotifyUserId: profile.id,
    displayName: profile.display_name ?? null,
    email: profile.email ?? null,
  });

  await setSession({
    spotifyUserId: profile.id,
    accessToken: tokenJson.access_token,
    refreshToken: tokenJson.refresh_token,
    expiresAt: Date.now() + tokenJson.expires_in * 1000,
  });

  return NextResponse.redirect(new URL("/recs", req.url));
}
