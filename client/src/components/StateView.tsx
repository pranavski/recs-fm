import type { ReactNode } from 'react';
import type { QueryState } from '../hooks/useSpotifyQuery';

interface Props<T> {
  readonly state: QueryState<T>;
  readonly children: (data: T) => ReactNode;
}

export function StateView<T>({ state, children }: Props<T>) {
  switch (state.status) {
    case 'idle':
    case 'loading':
      return <div className="state-view state-view--loading">Loading…</div>;
    case 'error':
      return (
        <div className="state-view state-view--error">
          Failed to load: {state.error}
        </div>
      );
    case 'success':
      return <>{children(state.data)}</>;
  }
}
