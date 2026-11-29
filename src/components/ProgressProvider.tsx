'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { canResume, readProgress, writeProgress, type ProgressEntry } from '@/lib/progress';

type ProgressContextValue = {
  ready: boolean;
  entries: Record<string, ProgressEntry>;
  save: (id: string, time: number, duration: number, publish?: boolean) => void;
  get: (id: string) => ProgressEntry | undefined;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<Record<string, ProgressEntry>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setEntries(readProgress());
    setReady(true);
  }, []);

  function save(id: string, time: number, duration: number, publish = true) {
    if (!Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0) return;
    const next = {
      ...readProgress(),
      [id]: { time, duration, updated: Date.now() },
    };
    writeProgress(next);
    if (publish) setEntries(next);
  }

  return (
    <ProgressContext.Provider value={{ ready, entries, save, get: (id) => entries[id] }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress must be used within ProgressProvider');
  return value;
}

export function resumeIds(entries: Record<string, ProgressEntry>) {
  return Object.entries(entries)
    .filter(([, entry]) => canResume(entry))
    .sort((a, b) => b[1].updated - a[1].updated)
    .map(([id]) => id);
}
