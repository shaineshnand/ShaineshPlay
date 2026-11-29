'use client';

import { useEffect, useState } from 'react';
import type { Title } from '@/types/title';
import { resumeIds, useProgress } from './ProgressProvider';
import { MovieRow } from './MovieRow';
import { useWatchlist } from './WatchlistProvider';

export function HomeRails() {
  const { ids, ready } = useWatchlist();
  const { entries, ready: progressReady } = useProgress();
  const [titles, setTitles] = useState<Title[]>([]);

  const continueKeys = progressReady ? resumeIds(entries) : [];
  const wanted = [...new Set([...continueKeys, ...ids])].join(',');

  useEffect(() => {
    if (!ready || !progressReady || !wanted) {
      setTitles([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/titles?ids=${encodeURIComponent(wanted)}`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data: Title[]) => {
        if (!cancelled) setTitles(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setTitles([]);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, progressReady, wanted]);

  if (!ready || !progressReady) return null;
  const byId = new Map(titles.map((title) => [title.id, title]));
  const continueItems = continueKeys.map((id) => byId.get(id)).filter((title): title is Title => Boolean(title));
  const saved = ids.map((id) => byId.get(id)).filter((title): title is Title => Boolean(title));

  return (
    <>
      <MovieRow title="Continue Watching" items={continueItems} />
      <MovieRow title="My List" items={saved} href="/my-list" />
    </>
  );
}
