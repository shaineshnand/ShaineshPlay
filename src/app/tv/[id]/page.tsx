import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Play } from 'lucide-react';
import { loadTmdb } from '@/components/loadTmdb';
import { MovieRow } from '@/components/MovieRow';
import { TmdbSetup } from '@/components/TmdbSetup';
import { WatchlistButton } from '@/components/WatchlistButton';
import { WhereToWatch } from '@/components/WhereToWatch';
import { getSeason, getSeriesDetails } from '@/lib/tmdb';

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ season?: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await loadTmdb(() => getSeriesDetails(Number(id)));
  return { title: result.data?.title ?? 'Series' };
}

export default async function SeriesDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { season: seasonQuery } = await searchParams;
  if (!/^\d+$/.test(id)) notFound();
  const result = await loadTmdb(() => getSeriesDetails(Number(id)));
  if (!result.data && (result.missing || result.invalid)) return <TmdbSetup invalid={result.invalid} />;
  const series = result.data;
  if (!series) notFound();
  const seasonCount = Math.max(1, series.seasons || 1);
  const season = Math.min(seasonCount, Math.max(1, Number(seasonQuery) || 1));
  const episodes = await getSeason(series.tmdbId, season);
  const image = series.backdrop || series.poster;

  return (
    <main className="app-main">
      <article className="feature detail-feature">
        {image && <img src={image} alt="" />}
        <div className="feature-shade" />
        <div className="feature-copy">
          <p className="feature-year">
            {series.year}
            {series.rating > 0 ? ` · ★ ${series.rating.toFixed(1)}` : ''}
            {series.seasons ? ` · ${series.seasons} seasons` : ''}
            {series.episodesCount ? ` · ${series.episodesCount} episodes` : ''}
          </p>
          <h1>{series.title}</h1>
          <p className="feature-facts">
            {series.genres.map((genre) => genre.name).join(' · ')}
            {series.imdbId ? (
              <>
                {' · '}
                <a className="imdb-link" href={`https://www.imdb.com/title/${series.imdbId}/`} target="_blank" rel="noreferrer">
                  IMDb
                </a>
              </>
            ) : null}
          </p>
          <p className="feature-text">{series.overview}</p>
          <WatchlistButton id={series.id} />
        </div>
        {series.trailer && (
          <Link className="feature-play" href={`/watch/tv/${series.tmdbId}`} aria-label={`Play ${series.title} trailer`}>
            <Play size={28} fill="currentColor" />
          </Link>
        )}
      </article>
      <WhereToWatch watch={series.whereToWatch} imdbId={series.imdbId} />
      {series.cast.length > 0 && (
        <section className="cast-block">
          <h2>Cast</h2>
          <div className="cast-row">
            {series.cast.map((person) => (
              <article key={person.id}>
                {person.photo ? <img src={person.photo} alt="" /> : <div className="cast-fallback" />}
                <strong>{person.name}</strong>
                <span>{person.character}</span>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="episodes">
        <div className="rail-head">
          <h2>Episodes</h2>
        </div>
        <div className="genre-list">
          {Array.from({ length: Math.min(seasonCount, 12) }, (_, index) => (
            <Link key={index + 1} className={season === index + 1 ? 'genre-chip active' : 'genre-chip'} href={`/tv/${series.tmdbId}?season=${index + 1}`}>
              Season {index + 1}
            </Link>
          ))}
        </div>
        <div className="episode-list">
          {episodes.map((episode) => (
            <article key={episode.number}>
              {episode.still ? <img src={episode.still} alt="" /> : <div className="cast-fallback" />}
              <div>
                <h3>
                  {episode.number}. {episode.name}
                </h3>
                {episode.runtime ? <p className="episode-time">{episode.runtime}m</p> : null}
                <p>{episode.overview}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <div className="rails">
        <MovieRow title="More like this" items={series.recommendations} href="/series" />
      </div>
    </main>
  );
}
