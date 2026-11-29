'use client';

import Link from 'next/link';
import { Check, Play, Plus } from 'lucide-react';
import type { Title } from '@/types/title';
import { canResume } from '@/lib/progress';
import { useProgress } from './ProgressProvider';
import { useWatchlist } from './WatchlistProvider';

export function titlePath(title: Title) {
  return title.media === 'tv' ? `/tv/${title.tmdbId}` : `/movie/${title.tmdbId}`;
}

export function watchPath(title: Title) {
  return `/watch/${title.media}/${title.tmdbId}`;
}

export function MovieCard({ movie }: { movie: Title }) {
  const { has, toggle } = useWatchlist();
  const { get } = useProgress();
  const saved = has(movie.id);
  const entry = get(movie.id);
  const progress = entry && entry.duration > 0 ? Math.min(100, (entry.time / entry.duration) * 100) : 0;
  const showProgress = canResume(entry) || (progress > 2 && progress < 98);
  const image = movie.poster || movie.backdrop;

  return (
    <article className="title-card">
      <Link href={titlePath(movie)} className="thumb-link">
        <div className="thumb">
          {image ? <img src={image} alt="" /> : <span className="thumb-fallback">{movie.title}</span>}
          {showProgress && (
            <span className="card-progress" aria-hidden="true">
              <i style={{ width: `${progress}%` }} />
            </span>
          )}
        </div>
        <div className="card-copy">
          <h3>{movie.title}</h3>
          <p>
            {movie.rating > 0 ? `★ ${movie.rating.toFixed(1)}` : movie.media === 'tv' ? 'Series' : 'Movie'}
            {movie.year ? ` · ${movie.year}` : ''}
          </p>
        </div>
      </Link>
      <div className="card-actions">
        <Link className="card-play" href={watchPath(movie)} aria-label={`Play trailer for ${movie.title}`}>
          <Play size={16} fill="currentColor" />
        </Link>
        <button
          type="button"
          className={saved ? 'card-add saved' : 'card-add'}
          aria-label={saved ? `Remove ${movie.title} from My List` : `Add ${movie.title} to My List`}
          aria-pressed={saved}
          onClick={() => toggle(movie.id)}
        >
          {saved ? <Check size={16} /> : <Plus size={16} />}
        </button>
      </div>
    </article>
  );
}
