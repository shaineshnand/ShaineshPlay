import Link from 'next/link';
import { MovieCard } from '@/components/MovieCard';
import { MovieFilters } from '@/components/MovieFilters';
import type { Genre, Title } from '@/types/title';

export function Catalogue({
  heading,
  base,
  genres,
  items,
  years,
  genre,
  year,
  length,
  sort,
  showLength,
}: {
  heading: string;
  base: '/movies' | '/series';
  genres: Genre[];
  items: Title[];
  years: number[];
  genre: string;
  year: string;
  length: string;
  sort: string;
  showLength: boolean;
}) {
  const spotlight = items[0];
  const href = spotlight ? (spotlight.media === 'tv' ? `/tv/${spotlight.tmdbId}` : `/movie/${spotlight.tmdbId}`) : '';

  return (
    <main className="app-main">
      {spotlight ? (
        <section className="browse-hero">
          <div>
            <p className="feature-year">
              {spotlight.year}
              {spotlight.rating > 0 ? ` · ★ ${spotlight.rating.toFixed(1)}` : ''}
            </p>
            <h1>{spotlight.title}</h1>
            <p className="feature-text">{spotlight.overview}</p>
            <Link className="text-link" href={href}>
              Open title
            </Link>
          </div>
          <Link href={href} className="browse-still" aria-label={spotlight.title}>
            <img src={spotlight.backdrop || spotlight.poster || ''} alt="" />
          </Link>
        </section>
      ) : (
        <h1 className="page-title-plain">{heading}</h1>
      )}
      <MovieFilters base={base} genres={genres} years={years} genre={genre} year={year} length={length} sort={sort} showLength={showLength} />
      {items.length === 0 ? (
        <p className="result-count">Nothing matches those filters.</p>
      ) : (
        <div className="movie-grid">
          {items.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </main>
  );
}
