import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { env } from "./env";

const SESSION_COOKIE = "sr_session";
const STATE_COOKIE = "sr_oauth_state";

const sessionSchema = z.object({
  spotifyUserId: z.string(),
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresAt: z.number(),
});

export type Session = z.infer<typeof sessionSchema>;

function b64url(buf: Buffer): string {
  return buf.toString("base64url");
}

function sign(payload: string): string {
  return b64url(createHmac("sha256", env().SESSION_SECRET).update(payload).digest());
}

function verify(payload: string, signature: string): boolean {
  const expected = Buffer.from(sign(payload), "base64url");
  const provided = Buffer.from(signature, "base64url");
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}

function encode(session: Session): string {
  const payload = b64url(Buffer.from(JSON.stringify(session), "utf8"));
  return `${payload}.${sign(payload)}`;
}

function decode(token: string): Session | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !verify(payload, signature)) return null;
  try {
    const raw = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return sessionSchema.parse(raw);
  } catch {
    return null;
  }
}

export async function setSession(session: Session): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, encode(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  return decode(raw);
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function issueOAuthState(): Promise<string> {
  const state = randomBytes(16).toString("hex");
  const jar = await cookies();
  jar.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 10,
  });
  return state;
}

export async function consumeOAuthState(candidate: string | null): Promise<boolean> {
  if (!candidate) return false;
  const jar = await cookies();
  const stored = jar.get(STATE_COOKIE)?.value;
  jar.delete(STATE_COOKIE);
  if (!stored) return false;
  const a = Buffer.from(stored);
  const b = Buffer.from(candidate);
  return a.length === b.length && timingSafeEqual(a, b);
}
