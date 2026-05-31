import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface AuthSession {
  readonly accessToken: string;
  readonly expiresAt: number;
}

interface AuthContextValue {
  readonly session: AuthSession | null;
  readonly error: string | null;
  readonly logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readSessionFromHash(): {
  session: AuthSession | null;
  error: string | null;
} {
  if (!window.location.hash) {
    return { session: null, error: null };
  }
  const params = new URLSearchParams(window.location.hash.slice(1));
  const error = params.get('error');
  if (error) {
    return { session: null, error };
  }
  const accessToken = params.get('access_token');
  const expiresIn = params.get('expires_in');
  if (!accessToken || !expiresIn) {
    return { session: null, error: null };
  }
  return {
    session: {
      accessToken,
      expiresAt: Date.now() + Number(expiresIn) * 1000,
    },
    error: null,
  };
}

function clearUrlHash(): void {
  window.history.replaceState(null, '', window.location.pathname);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const { session: parsed, error: parsedError } = readSessionFromHash();
    if (parsed || parsedError) {
      clearUrlHash();
      setSession(parsed);
      setError(parsedError);
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    const msUntilExpiry = session.expiresAt - Date.now();
    if (msUntilExpiry <= 0) {
      setSession(null);
      return;
    }
    const timeout = window.setTimeout(() => setSession(null), msUntilExpiry);
    return () => window.clearTimeout(timeout);
  }, [session]);

  const logout = useCallback(() => {
    setSession(null);
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ session, error, logout }),
    [session, error, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
