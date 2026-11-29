'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import type { Title } from '@/types/title';
import { watchPath } from './MovieCard';
import { WatchlistButton } from './WatchlistButton';

export function HeroStage({ movies }: { movies: Title[] }) {
  const slides = movies.slice(0, 5);
  const [index, setIndex] = useState(0);
  const movie = slides[index];

  useEffect(() => {
    if (!slides.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 8000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!movie) return null;
  const side = slides.filter((item) => item.id !== movie.id).slice(0, 3);
  const image = movie.backdrop || movie.poster;

  return (
    <section className="stage">
      <article className="feature">
        {image && <img src={image} alt="" />}
        <div className="feature-shade" />
        <div className="dots" role="tablist" aria-label="Featured titles">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              className={slideIndex === index ? 'dot on' : 'dot'}
              aria-label={`Show ${slide.title}`}
              onClick={() => setIndex(slideIndex)}
            />
          ))}
        </div>
        <div className="feature-copy">
          <p className="feature-year">
            {movie.year || (movie.media === 'tv' ? 'Series' : 'Movie')}
            {movie.rating > 0 ? ` · ★ ${movie.rating.toFixed(1)}` : ''}
          </p>
          <h1>{movie.title}</h1>
          <p className="feature-facts">{movie.media === 'tv' ? 'Series' : 'Movie'}</p>
          <p className="feature-text">{movie.overview}</p>
          <WatchlistButton id={movie.id} />
        </div>
        <Link className="feature-play" href={watchPath(movie)} aria-label={`Play ${movie.title} trailer`}>
          <Play size={28} fill="currentColor" />
        </Link>
      </article>
      <aside className="side-panel">
        <h2>Trending now</h2>
        <ul>
          {side.map((item) => (
            <li key={item.id}>
              <Link href={watchPath(item)} className="side-thumb" aria-label={`Play ${item.title} trailer`}>
                {item.poster ? <img src={item.poster} alt="" /> : <span />}
                <Play size={12} fill="currentColor" />
              </Link>
              <div>
                <Link href={item.media === 'tv' ? `/tv/${item.tmdbId}` : `/movie/${item.tmdbId}`}>
                  <strong>{item.title}</strong>
                </Link>
                <span>
                  {item.rating > 0 ? `★ ${item.rating.toFixed(1)}` : item.media === 'tv' ? 'Series' : 'Movie'}
                  {item.year ? ` · ${item.year}` : ''}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
