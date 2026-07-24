import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { issueOAuthState } from "@/lib/session";

const SCOPES = ["user-top-read", "user-read-email", "user-read-private", "user-read-recently-played"].join(" ");

export async function GET() {
  const state = await issueOAuthState();
  const params = new URLSearchParams({
    response_type: "code",
    client_id: env().SPOTIFY_CLIENT_ID,
    scope: SCOPES,
    redirect_uri: env().SPOTIFY_REDIRECT_URI,
    state,
    show_dialog: "false",
  });
  return NextResponse.redirect(`https://accounts.spotify.com/authorize?${params}`);
}
