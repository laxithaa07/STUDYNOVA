import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs an async API function and tracks { data, loading, error }.
 * It re-runs when any value in `deps` changes and ignores results from outdated requests.
 */
export default function useApi(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const latest = useRef(0);

  const load = useCallback(async () => {
    const id = ++latest.current;
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const res = await fetcher();
      if (id === latest.current) setState({ data: res.data, loading: false, error: '' });
    } catch (err) {
      if (id === latest.current) setState({ data: null, loading: false, error: err.message });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    load();
    return () => {
      latest.current += 1; // invalidate in-flight requests on unmount
    };
  }, [load]);

  return { ...state, reload: load };
}
