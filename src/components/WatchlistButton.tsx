'use client';

import { Check, Plus } from 'lucide-react';
import { useWatchlist } from './WatchlistProvider';

export function WatchlistButton({ id }: { id: string }) {
  const { has, toggle } = useWatchlist();
  const saved = has(id);

  return (
    <button type="button" className="btn-list" onClick={() => toggle(id)} aria-pressed={saved}>
      {saved ? <Check size={20} /> : <Plus size={20} />}
      {saved ? 'In My List' : 'My List'}
    </button>
  );
}
