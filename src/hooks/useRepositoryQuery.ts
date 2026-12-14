import { useCallback, useEffect, useRef, useState } from 'react';
import { repository } from '../services';

export interface QueryState<T> {
  data: T | undefined;
  error: Error | null;
  loading: boolean;
  reload: () => void;
}

/**
 * Runs `fetcher`, then re-runs it whenever the repository reports a change
 * (live updates). Keeps showing the previous data during background refreshes
 * so the UI never flashes back to a loading state.
 */
export function useRepositoryQuery<T>(fetcher: () => Promise<T>, deps: readonly unknown[]): QueryState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);

  // Reset during render when the inputs change (React's recommended pattern,
  // avoids an extra render pass compared with resetting inside an effect).
  const depsKey = JSON.stringify(deps);
  const [prevKey, setPrevKey] = useState(depsKey);
  if (prevKey !== depsKey) {
    setPrevKey(depsKey);
    setData(undefined);
    setError(null);
    setLoading(true);
  }
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const run = useCallback(() => {
    const id = ++requestId.current;
    fetcherRef
      .current()
      .then((result) => {
        if (id !== requestId.current) return; // a newer request superseded this one
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (id !== requestId.current) return;
        setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, []);

  useEffect(() => {
    run();
    return repository.subscribe(run);
    // depsKey captures the caller-supplied dependencies.
  }, [depsKey, run]);

  return { data, error, loading, reload: run };
}
