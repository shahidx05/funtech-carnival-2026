import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Lightweight data-fetching hook.
 *
 * Usage:
 *   const { data, loading, error, retry } = useFetch(getEvents);
 *   const { data, loading, error, retry } = useFetch(() => getQuizQuestions("teach"), []);
 *
 * @param {Function} fn       Async function that returns data (from api.js).
 * @param {Array}    deps     Re-run when these change (like useEffect deps).
 * @returns {{ data: any, loading: boolean, error: string|null, retry: Function }}
 */
export function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  // Keep a stable ref to fn so we can call it without adding it to deps
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const execute = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fnRef.current();
      setState({ data, loading: false, error: null });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message || "Something went wrong." });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    execute();
  }, [execute]);

  return { ...state, retry: execute };
}
