import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const KEY = 'ce_compare';
const CompareContext = createContext(null);

function readCompareIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x).slice(0, 3) : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }) {
  const [ids, setIds] = useState(readCompareIds);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* ignore storage errors */
    }
  }, [ids]);

  const has = useCallback((id) => ids.includes(id), [ids]);

  const toggle = useCallback((id) => {
    if (!id) return;
    setIds((prev) => {
      if (prev.includes(id)) {
        toast.success('Removed from compare');
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) {
        toast.error('You can compare up to 3 venues');
        return prev;
      }
      toast.success('Added to compare');
      return [...prev, id];
    });
  }, []);

  const remove = useCallback((id) => {
    setIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const pruneMissing = useCallback((validIds) => {
    const valid = new Set(validIds);
    setIds((prev) => {
      const next = prev.filter((id) => valid.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(
    () => ({ ids, has, toggle, remove, pruneMissing, clear }),
    [ids, has, toggle, remove, pruneMissing, clear]
  );
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  return useContext(CompareContext);
}
