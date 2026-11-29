import { loadTmdb } from '@/components/loadTmdb';
import { MovieCard } from '@/components/MovieCard';
import { SearchForm } from '@/components/SearchForm';
import { TmdbSetup } from '@/components/TmdbSetup';
import { searchTitles } from '@/lib/tmdb';

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams;
  const query = q.trim();
  const result = await loadTmdb(async () => (query ? searchTitles(query) : []));
  if (!result.data && (result.missing || result.invalid)) return <TmdbSetup invalid={result.invalid} />;
  const results = result.data ?? [];

  return (
    <main className="app-main">
      <div className="page-intro">
        <h1>Search</h1>
        <SearchForm initial={query} />
        {query && results.length > 0 && (
          <p className="result-count">
            {results.length} {results.length === 1 ? 'title' : 'titles'} for “{query}”
          </p>
        )}
        {query && results.length === 0 && <p className="result-count">No movies or series for “{query}”.</p>}
        {!query && <p className="result-count">Search movies and series.</p>}
      </div>
      {results.length > 0 && (
        <div className="movie-grid">
          {results.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </main>
  );
}
