import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Play } from 'lucide-react';
import { loadTmdb } from '@/components/loadTmdb';
import { MovieRow } from '@/components/MovieRow';
import { TmdbSetup } from '@/components/TmdbSetup';
import { WatchlistButton } from '@/components/WatchlistButton';
import { WhereToWatch } from '@/components/WhereToWatch';
import { getMovieDetails } from '@/lib/tmdb';

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await loadTmdb(() => getMovieDetails(Number(id)));
  return { title: result.data?.title ?? 'Movie' };
}

export default async function MovieDetailPage({ params }: PageProps) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const result = await loadTmdb(() => getMovieDetails(Number(id)));
  if (!result.data && (result.missing || result.invalid)) return <TmdbSetup invalid={result.invalid} />;
  const movie = result.data;
  if (!movie) notFound();
  const image = movie.backdrop || movie.poster;

  return (
    <main className="app-main">
      <article className="feature detail-feature">
        {image && <img src={image} alt="" />}
        <div className="feature-shade" />
        <div className="feature-copy">
          <p className="feature-year">
            {movie.year}
            {movie.rating > 0 ? ` · ★ ${movie.rating.toFixed(1)}` : ''}
            {movie.runtime ? ` · ${movie.runtime}m` : ''}
          </p>
          <h1>{movie.title}</h1>
          <p className="feature-facts">
            {movie.genres.map((genre) => genre.name).join(' · ')}
            {movie.imdbId ? (
              <>
                {' · '}
                <a className="imdb-link" href={`https://www.imdb.com/title/${movie.imdbId}/`} target="_blank" rel="noreferrer">
                  IMDb
                </a>
              </>
            ) : null}
          </p>
          <p className="feature-text">{movie.overview}</p>
          <WatchlistButton id={movie.id} />
        </div>
        {movie.trailer && (
          <Link className="feature-play" href={`/watch/movie/${movie.tmdbId}`} aria-label={`Play ${movie.title} trailer`}>
            <Play size={28} fill="currentColor" />
          </Link>
        )}
      </article>
      <WhereToWatch watch={movie.whereToWatch} imdbId={movie.imdbId} />
      {movie.cast.length > 0 && (
        <section className="cast-block">
          <h2>Cast</h2>
          <div className="cast-row">
            {movie.cast.map((person) => (
              <article key={person.id}>
                {person.photo ? <img src={person.photo} alt="" /> : <div className="cast-fallback" />}
                <strong>{person.name}</strong>
                <span>{person.character}</span>
              </article>
            ))}
          </div>
        </section>
      )}
      <div className="rails">
        <MovieRow title="More like this" items={movie.recommendations} href="/movies" />
      </div>
    </main>
  );
}
