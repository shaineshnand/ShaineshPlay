import Link from 'next/link';
import { HeroStage } from '@/components/HeroStage';
import { HomeRails } from '@/components/HomeRails';
import { loadTmdb } from '@/components/loadTmdb';
import { MovieRow } from '@/components/MovieRow';
import { TmdbSetup } from '@/components/TmdbSetup';
import { getMovieGenres, getPopularMovies, getPopularSeries, getTrending, getUpcomingMovies } from '@/lib/tmdb';

export default async function Home() {
  const result = await loadTmdb(async () => {
    const [trending, movies, series, upcoming, genres] = await Promise.all([
      getTrending(),
      getPopularMovies(),
      getPopularSeries(),
      getUpcomingMovies(),
      getMovieGenres(),
    ]);
    return { trending, movies, series, upcoming, genres };
  });
  if (!result.data) return <TmdbSetup invalid={result.invalid} />;
  const { trending, movies, series, upcoming, genres } = result.data;

  return (
    <main className="app-main">
      <HeroStage movies={trending} />
      <div className="genre-row">
        <span>Find by genre</span>
        {genres.slice(0, 8).map((genre) => (
          <Link key={genre.id} href={`/movies?genre=${genre.id}`}>
            {genre.name}
          </Link>
        ))}
      </div>
      <div className="rails">
        <HomeRails />
        <MovieRow title="Trending" items={trending} href="/movies" />
        <MovieRow title="Popular movies" items={movies} href="/movies" />
        <MovieRow title="TV series" items={series} href="/series" />
        <MovieRow title="Coming soon" items={upcoming} href="/movies?sort=newest" />
      </div>
    </main>
  );
}
