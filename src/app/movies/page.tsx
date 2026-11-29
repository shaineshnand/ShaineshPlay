import { Catalogue } from '@/components/Catalogue';
import { loadTmdb } from '@/components/loadTmdb';
import { TmdbSetup } from '@/components/TmdbSetup';
import { discoverMovies, getMovieGenres } from '@/lib/tmdb';

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string; year?: string; length?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const yearNow = new Date().getFullYear();
  const years = Array.from({ length: 16 }, (_, index) => yearNow + 1 - index);
  const result = await loadTmdb(async () => {
    const [genres, items] = await Promise.all([
      getMovieGenres(),
      discoverMovies({ genre: params.genre, year: params.year, length: params.length, sort: params.sort }),
    ]);
    return { genres, items };
  });
  if (!result.data) return <TmdbSetup invalid={result.invalid} />;

  return (
    <Catalogue
      heading="Movies"
      base="/movies"
      genres={result.data.genres}
      items={result.data.items}
      years={years}
      genre={params.genre ?? ''}
      year={params.year ?? ''}
      length={params.length ?? ''}
      sort={params.sort ?? ''}
      showLength
    />
  );
}
