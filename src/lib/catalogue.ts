import { movies } from '@/data/movies';
import type { Movie } from '@/types/movie';

export function getMovies() {
  return movies;
}

export function getMovie(id: string) {
  return movies.find((movie) => movie.id === id);
}

export function getFeatured() {
  return movies.find((movie) => movie.featured) ?? movies[0];
}

export function getGenres() {
  return [...new Set(movies.map((movie) => movie.genre))];
}

export function moviesByGenre(genre: string) {
  return movies.filter((movie) => movie.genre.toLowerCase() === genre.toLowerCase());
}

export function searchMovies(query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return movies.filter((movie) =>
    [movie.title, movie.genre, movie.director, movie.description].some((value) => value.toLowerCase().includes(needle)),
  );
}

export function getYears() {
  return [...new Set(movies.map((movie) => movie.year))].sort((a, b) => b - a);
}

export function filterMovies(options: { genre?: string; year?: string; length?: string; sort?: string }) {
  let items = [...movies];
  if (options.genre) {
    items = items.filter((movie) => movie.genre.toLowerCase() === options.genre?.toLowerCase());
  }
  if (options.year) {
    items = items.filter((movie) => String(movie.year) === options.year);
  }
  if (options.length === 'short') items = items.filter((movie) => movie.minutes < 30);
  if (options.length === 'feature') items = items.filter((movie) => movie.minutes >= 30 && movie.minutes < 120);
  if (options.length === 'long') items = items.filter((movie) => movie.minutes >= 120);
  if (options.sort === 'year') items.sort((a, b) => b.year - a.year);
  if (options.sort === 'title') items.sort((a, b) => a.title.localeCompare(b.title));
  if (options.sort === 'shortest') items.sort((a, b) => a.minutes - b.minutes);
  if (options.sort === 'longest') items.sort((a, b) => b.minutes - a.minutes);
  return items;
}

export function relatedMovies(movie: Movie) {
  const sameGenre = movies.filter((item) => item.id !== movie.id && item.genre === movie.genre);
  const others = movies.filter((item) => item.id !== movie.id && item.genre !== movie.genre);
  return [...sameGenre, ...others].slice(0, 8);
}
