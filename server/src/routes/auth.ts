import { Router, type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import {
  buildAuthorizeUrl,
  exchangeCodeForToken,
} from '../services/spotifyAuth.js';

const STATE_COOKIE = 'spotify_oauth_state';
const STATE_COOKIE_MAX_AGE_MS = 10 * 60 * 1000;

export const authRouter = Router();

authRouter.get('/login', (_req: Request, res: Response) => {
  const state = crypto.randomBytes(16).toString('hex');

  res.cookie(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: STATE_COOKIE_MAX_AGE_MS,
  });

  res.redirect(buildAuthorizeUrl(state));
});

authRouter.get(
  '/callback',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code, state, error } = req.query;

      if (typeof error === 'string') {
        return redirectWithError(res, error);
      }

      if (typeof code !== 'string' || typeof state !== 'string') {
        return redirectWithError(res, 'missing_code_or_state');
      }

      const expectedState = req.cookies[STATE_COOKIE] as string | undefined;
      if (!expectedState || expectedState !== state) {
        return redirectWithError(res, 'state_mismatch');
      }
      res.clearCookie(STATE_COOKIE);

      const token = await exchangeCodeForToken(code);

      const fragment = new URLSearchParams({
        access_token: token.access_token,
        expires_in: String(token.expires_in),
      });
      res.redirect(`${env.FRONTEND_URL}/#${fragment.toString()}`);
    } catch (err) {
      next(err);
    }
  },
);

function redirectWithError(res: Response, code: string): void {
  const fragment = new URLSearchParams({ error: code });
  res.redirect(`${env.FRONTEND_URL}/#${fragment.toString()}`);
}
