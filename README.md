# Spotify Recs

Two independent projects:

- **`server/`** — Express + TypeScript. Handles the OAuth code exchange (holds the Spotify `client_secret`) and CSRF-protects the login flow with a state cookie. After exchanging the code, it redirects the browser to the client with the access token in the URL fragment.
- **`client/`** — Vite + React 19 + TypeScript. Reads the token from the URL fragment on mount, stores it in React state via `AuthContext`, and renders the dashboard with the user's top artists and tracks (medium-term).

## One-time setup

1. Create a Spotify app at <https://developer.spotify.com/dashboard>.
2. Add `http://127.0.0.1:4000/auth/callback` as a redirect URI.
3. Copy your Client ID and Client Secret.

```bash
cd server
cp .env.example .env  # then fill in SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET
npm install

cd ../client
cp .env.example .env  # default points to http://127.0.0.1:4000
npm install
```

## Running

In two terminals:

```bash
cd server && npm run dev   # http://127.0.0.1:4000
cd client && npm run dev   # http://127.0.0.1:5173
```

Open <http://127.0.0.1:5173> and click "Login with Spotify."

## OAuth flow

```
React (5173) → GET server:4000/auth/login
            ← 302 redirect to Spotify (with state cookie set)
Spotify     → user grants consent
            ← 302 to server:4000/auth/callback?code=...&state=...
Server      → verifies state cookie, exchanges code for access token
            ← 302 to client:5173/#access_token=...&expires_in=...
React       → AuthContext reads the hash, stores token in state,
              clears the URL, renders the dashboard
```
