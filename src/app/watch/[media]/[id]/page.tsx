import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadTmdb } from '@/components/loadTmdb';
import { TmdbSetup } from '@/components/TmdbSetup';
import { getMovieDetails, getSeriesDetails } from '@/lib/tmdb';

type PageProps = { params: Promise<{ media: string; id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { media, id } = await params;
  if (media !== 'movie' && media !== 'tv') return { title: 'Watch' };
  const result = await loadTmdb(() => (media === 'movie' ? getMovieDetails(Number(id)) : getSeriesDetails(Number(id))));
  return { title: result.data ? `Trailer · ${result.data.title}` : 'Watch' };
}

export default async function WatchTrailerPage({ params }: PageProps) {
  const { media, id } = await params;
  if ((media !== 'movie' && media !== 'tv') || !/^\d+$/.test(id)) notFound();
  const result = await loadTmdb(() => (media === 'movie' ? getMovieDetails(Number(id)) : getSeriesDetails(Number(id))));
  if (!result.data && (result.missing || result.invalid)) return <TmdbSetup invalid={result.invalid} />;
  const title = result.data;
  if (!title) notFound();
  const back = media === 'tv' ? `/tv/${title.tmdbId}` : `/movie/${title.tmdbId}`;

  return (
    <main className="trailer-page">
      <Link className="player-back show" href={back}>
        {title.title} · Official trailer
      </Link>
      {title.trailer ? (
        <iframe
          src={`https://www.youtube.com/embed/${title.trailer}?autoplay=1&rel=0`}
          title={`${title.title} trailer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <div className="player-message">
          <h1>{title.title}</h1>
          <p>TMDB does not have a trailer for this title yet.</p>
          <Link className="btn-play" href={back}>
            Back to details
          </Link>
        </div>
      )}
    </main>
  );
}
