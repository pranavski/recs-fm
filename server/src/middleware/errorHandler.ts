import type { ErrorRequestHandler } from 'express';
import { SpotifyAuthError } from '../services/spotifyAuth.js';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof SpotifyAuthError) {
    console.error(`[SpotifyAuthError ${err.status}]`, err.message);
    res.status(err.status).json({ error: 'spotify_auth_failed' });
    return;
  }

  console.error('[unhandled error]', err);
  res.status(500).json({ error: 'internal_error' });
};
