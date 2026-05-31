import { useEffect, useState } from 'react';
import { SpotifyApiClientError } from '../services/spotifyService';
import { useAuth } from '../contexts/AuthContext';

export type QueryState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

interface QueryFn<T> {
  (args: { token: string; signal: AbortSignal }): Promise<T>;
}

export function useSpotifyQuery<T>(
  queryFn: QueryFn<T>,
  deps: readonly unknown[],
): QueryState<T> {
  const { session, logout } = useAuth();
  const [state, setState] = useState<QueryState<T>>({ status: 'idle' });

  useEffect(() => {
    if (!session) {
      setState({ status: 'idle' });
      return;
    }

    const controller = new AbortController();
    setState({ status: 'loading' });

    queryFn({ token: session.accessToken, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: 'success', data });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof SpotifyApiClientError && err.status === 401) {
          logout();
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Unknown error fetching data';
        setState({ status: 'error', error: message });
      });

    return () => controller.abort();
    // queryFn is intentionally excluded; callers pass a fresh closure each
    // render and the `deps` list represents its real input dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, ...deps]);

  return state;
}
