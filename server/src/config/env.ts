import 'dotenv/config';

export interface Env {
  readonly PORT: number;
  readonly SPOTIFY_CLIENT_ID: string;
  readonly SPOTIFY_CLIENT_SECRET: string;
  readonly SPOTIFY_REDIRECT_URI: string;
  readonly FRONTEND_URL: string;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.length === 0) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Copy .env.example to .env and fill in values.`,
    );
  }
  return value;
}

export const env: Env = {
  PORT: Number(process.env.PORT ?? 4000),
  SPOTIFY_CLIENT_ID: required('SPOTIFY_CLIENT_ID'),
  SPOTIFY_CLIENT_SECRET: required('SPOTIFY_CLIENT_SECRET'),
  SPOTIFY_REDIRECT_URI: required('SPOTIFY_REDIRECT_URI'),
  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://127.0.0.1:5173',
};
