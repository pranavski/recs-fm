import { SERVER_URL } from '../config';

interface Props {
  readonly authError: string | null;
}

export function LoginPage({ authError }: Props) {
  return (
    <main className="login">
      <div className="login__panel">
        <h1 className="login__title">Spotify Recs</h1>
        <p className="login__subtitle">
          Sign in to see your top artists, top tracks, and (soon) smarter
          recommendations.
        </p>
        <a className="button button--primary" href={`${SERVER_URL}/auth/login`}>
          Login with Spotify
        </a>
        {authError && (
          <p className="login__error">Authentication failed: {authError}</p>
        )}
      </div>
    </main>
  );
}
