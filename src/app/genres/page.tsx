import { loadTmdb } from '@/components/loadTmdb';
import { MovieRow } from '@/components/MovieRow';
import { TmdbSetup } from '@/components/TmdbSetup';
import { discoverMovies, getMovieGenres } from '@/lib/tmdb';

const featured = [28, 35, 18, 27, 878, 53];

export default async function GenresPage() {
  const result = await loadTmdb(async () => {
    const genres = await getMovieGenres();
    const chosen = featured.map((id) => genres.find((genre) => genre.id === id)).filter((genre) => genre !== undefined);
    const rows = await Promise.all(
      chosen.map(async (genre) => ({
        genre,
        items: await discoverMovies({ genre: String(genre.id) }),
      })),
    );
    return rows;
  });
  if (!result.data) return <TmdbSetup invalid={result.invalid} />;

  return (
    <main className="app-main">
      <div className="page-intro">
        <h1>Genres</h1>
      </div>
      <div className="rails">
        {result.data.map((row) => (
          <MovieRow key={row.genre.id} title={row.genre.name} items={row.items} href={`/movies?genre=${row.genre.id}`} />
        ))}
      </div>
    </main>
  );
}
