import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { LibraryEntry, LibraryStatus } from '../types';

type LibraryContextValue = {
  entries: LibraryEntry[];
  totalCount: number;
  addEntry: (entry: LibraryEntry) => void;
  updateEntry: (
    gameId: number,
    updates: Partial<Pick<LibraryEntry, 'status' | 'platform' | 'personalRating' | 'review'>>,
  ) => void;
  removeEntry: (gameId: number) => void;
  findEntry: (gameId: number) => LibraryEntry | undefined;
  isInLibrary: (gameId: number) => boolean;
  countByStatus: () => Record<LibraryStatus, number>;
};

const LibraryContext = createContext<LibraryContextValue | undefined>(undefined);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<LibraryEntry[]>([]);

  const addEntry = useCallback((entry: LibraryEntry) => {
    setEntries((current) => {
      if (current.some((item) => item.gameId === entry.gameId)) return current;
      return [...current, entry];
    });
  }, []);

  const updateEntry = useCallback(
    (
      gameId: number,
      updates: Partial<Pick<LibraryEntry, 'status' | 'platform' | 'personalRating' | 'review'>>,
    ) => {
      setEntries((current) =>
        current.map((entry) => (entry.gameId === gameId ? { ...entry, ...updates } : entry)),
      );
    },
    [],
  );

  const removeEntry = useCallback((gameId: number) => {
    setEntries((current) => current.filter((entry) => entry.gameId !== gameId));
  }, []);

  const findEntry = useCallback((gameId: number) => entries.find((entry) => entry.gameId === gameId), [entries]);

  const isInLibrary = useCallback((gameId: number) => entries.some((entry) => entry.gameId === gameId), [entries]);

  const counts = useMemo(() => {
    const tally: Record<LibraryStatus, number> = { 'Quero jogar': 0, 'A jogar': 0, Terminado: 0, Abandonado: 0 };
    for (const entry of entries) {
      tally[entry.status] += 1;
    }
    return tally;
  }, [entries]);

  const countByStatus = useCallback(() => counts, [counts]);

  const totalCount = entries.length;

  const value = useMemo(
    () => ({
      entries,
      totalCount,
      addEntry,
      updateEntry,
      removeEntry,
      findEntry,
      isInLibrary,
      countByStatus,
    }),
    [entries, totalCount, addEntry, updateEntry, removeEntry, findEntry, isInLibrary, countByStatus],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export const useLibrary = (): LibraryContextValue => {
  const context = useContext(LibraryContext);
  if (context === undefined) {
    throw new Error('useLibrary deve ser usado dentro de um LibraryProvider.');
  }
  return context;
};
