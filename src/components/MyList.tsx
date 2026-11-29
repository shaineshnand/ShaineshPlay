'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Title } from '@/types/title';
import { MovieCard } from './MovieCard';
import { useWatchlist } from './WatchlistProvider';

export function MyList() {
  const { ids, ready } = useWatchlist();
  const [items, setItems] = useState<Title[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready) return;
    if (ids.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/titles?ids=${encodeURIComponent(ids.join(','))}`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data: Title[]) => {
        if (!cancelled) setItems(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, ids]);

  if (!ready || loading) return <div className="list-pending" />;
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your list is empty</h2>
        <p>Add movies and series with My List. They stay on this device.</p>
        <Link className="btn-play" href="/movies">
          Browse movies
        </Link>
      </div>
    );
  }

  return (
    <div className="movie-grid">
      {items.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
