import { useCallback, useEffect, useRef, useState } from "react";

export interface AsyncState<T> {
  data: T | undefined;
  loading: boolean;
  failed: boolean;
  reload: () => void;
  setData: (next: T | ((prev: T | undefined) => T | undefined)) => void;
}

/** Runs `load` on mount and whenever `key` changes; keeps the last data on screen while it reloads. */
export function useAsync<T>(load: () => Promise<T>, key: string = ""): AsyncState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    let live = true;
    setLoading(true);
    setFailed(false);
    loadRef.current().then(
      (value) => {
        if (!live) return;
        setData(value);
        setLoading(false);
      },
      () => {
        if (!live) return;
        setFailed(true);
        setLoading(false);
      },
    );
    return () => {
      live = false;
    };
  }, [key, turn]);

  const reload = useCallback(() => setTurn((t) => t + 1), []);
  return { data, loading, failed, reload, setData };
}
