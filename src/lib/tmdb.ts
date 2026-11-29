import type { Episode, Genre, MediaKind, Title, TitleDetails, WatchOffer, WhereToWatch } from '@/types/title';

const BASE = 'https://api.themoviedb.org/3';

type ListItem = {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
};

type Video = { site: string; type: string; key: string; official?: boolean };
type Credit = { id: number; name: string; character?: string; profile_path?: string | null };

export function hasTmdb() {
  return Boolean(process.env.TMDB_API_KEY);
}

export function tmdbImage(path: string | null | undefined, size: 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' = 'w500') {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export class TmdbError extends Error {
  status: number;
  constructor(status: number) {
    super(`TMDB request failed (${status})`);
    this.status = status;
  }
}

async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) throw new TmdbError(401);
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set('api_key', apiKey);
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
  }
  const response = await fetch(url, { next: { revalidate: 60 * 30 } });
  if (response.status === 404) throw new TmdbError(404);
  if (!response.ok) throw new TmdbError(response.status);
  return response.json() as Promise<T>;
}

function mapItem(item: ListItem, media: MediaKind): Title {
  const date = media === 'movie' ? item.release_date : item.first_air_date;
  return {
    id: `${media}:${item.id}`,
    tmdbId: item.id,
    media,
    title: (media === 'movie' ? item.title : item.name) || 'Untitled',
    year: (date || '').slice(0, 4),
    overview: item.overview || '',
    poster: tmdbImage(item.poster_path, 'w500'),
    backdrop: tmdbImage(item.backdrop_path, 'w1280'),
    rating: Math.round((item.vote_average || 0) * 10) / 10,
  };
}

function withPosters(items: Title[]) {
  return items.filter((item) => item.poster || item.backdrop);
}

export async function getTrending() {
  const data = await tmdb<{ results: ListItem[] }>('/trending/all/week');
  return withPosters(
    data.results
      .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
      .map((item) => mapItem(item, item.media_type as MediaKind)),
  );
}

export async function getPopularMovies() {
  const data = await tmdb<{ results: ListItem[] }>('/movie/popular');
  return withPosters(data.results.map((item) => mapItem(item, 'movie')));
}

export async function getUpcomingMovies() {
  const data = await tmdb<{ results: ListItem[] }>('/movie/upcoming');
  return withPosters(data.results.map((item) => mapItem(item, 'movie')));
}

export async function getPopularSeries() {
  const data = await tmdb<{ results: ListItem[] }>('/tv/popular');
  return withPosters(data.results.map((item) => mapItem(item, 'tv')));
}

export async function getMovieGenres() {
  const data = await tmdb<{ genres: Genre[] }>('/genre/movie/list');
  return data.genres;
}

export async function getTvGenres() {
  const data = await tmdb<{ genres: Genre[] }>('/genre/tv/list');
  return data.genres;
}

export async function discoverMovies(options: { genre?: string; year?: string; length?: string; sort?: string }) {
  const params: Record<string, string> = { sort_by: 'popularity.desc', include_adult: 'false' };
  if (options.genre) params.with_genres = options.genre;
  if (options.year) params.primary_release_year = options.year;
  if (options.sort === 'rating') {
    params.sort_by = 'vote_average.desc';
    params['vote_count.gte'] = '200';
  }
  if (options.sort === 'newest') params.sort_by = 'primary_release_date.desc';
  if (options.length === 'short') params['with_runtime.lte'] = '30';
  if (options.length === 'feature') {
    params['with_runtime.gte'] = '40';
    params['with_runtime.lte'] = '119';
  }
  if (options.length === 'long') params['with_runtime.gte'] = '120';
  const data = await tmdb<{ results: ListItem[] }>('/discover/movie', params);
  return withPosters(data.results.map((item) => mapItem(item, 'movie')));
}

export async function discoverSeries(options: { genre?: string; year?: string; sort?: string }) {
  const params: Record<string, string> = { sort_by: 'popularity.desc', include_adult: 'false' };
  if (options.genre) params.with_genres = options.genre;
  if (options.year) params.first_air_date_year = options.year;
  if (options.sort === 'rating') {
    params.sort_by = 'vote_average.desc';
    params['vote_count.gte'] = '100';
  }
  if (options.sort === 'newest') params.sort_by = 'first_air_date.desc';
  const data = await tmdb<{ results: ListItem[] }>('/discover/tv', params);
  return withPosters(data.results.map((item) => mapItem(item, 'tv')));
}

export async function searchTitles(query: string) {
  const data = await tmdb<{ results: ListItem[] }>('/search/multi', { query });
  return withPosters(
    data.results
      .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
      .map((item) => mapItem(item, item.media_type as MediaKind)),
  );
}

function pickTrailer(videos?: { results?: Video[] }) {
  const list = (videos?.results ?? []).filter((video) => video.site === 'YouTube' && video.key);
  return (
    list.find((video) => video.type === 'Trailer' && video.official)?.key ||
    list.find((video) => video.type === 'Trailer')?.key ||
    list.find((video) => video.type === 'Teaser')?.key ||
    list[0]?.key ||
    null
  );
}

type Provider = { provider_id: number; provider_name: string; logo_path?: string | null };
type CountryOffers = {
  link?: string;
  flatrate?: Provider[];
  free?: Provider[];
  ads?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
};

type MoviePayload = ListItem & {
  runtime?: number;
  genres?: Genre[];
  credits?: { cast?: Credit[] };
  videos?: { results?: Video[] };
  recommendations?: { results?: ListItem[] };
  external_ids?: { imdb_id?: string | null };
  'watch/providers'?: { results?: Record<string, CountryOffers> };
};

const WATCH_REGION = 'NZ';

function mapOffers(list?: Provider[]): WatchOffer[] {
  const seen = new Set<number>();
  const offers: WatchOffer[] = [];
  for (const item of list ?? []) {
    if (seen.has(item.provider_id)) continue;
    seen.add(item.provider_id);
    offers.push({ id: item.provider_id, name: item.provider_name, logo: tmdbImage(item.logo_path, 'w185') });
  }
  return offers;
}

function mapWhereToWatch(payload?: { results?: Record<string, CountryOffers> }): WhereToWatch {
  const country = payload?.results?.[WATCH_REGION];
  return {
    region: WATCH_REGION,
    link: country?.link ?? null,
    stream: mapOffers(country?.flatrate),
    free: mapOffers([...(country?.free ?? []), ...(country?.ads ?? [])]),
    rent: mapOffers(country?.rent),
    buy: mapOffers(country?.buy),
  };
}

type SeriesPayload = MoviePayload & {
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
};

function mapDetails(item: SeriesPayload, media: MediaKind, extras: Partial<TitleDetails> = {}): TitleDetails {
  const base = mapItem(item, media);
  return {
    ...base,
    runtime: item.runtime ?? item.episode_run_time?.[0] ?? null,
    genres: item.genres ?? [],
    cast: (item.credits?.cast ?? []).slice(0, 12).map((person) => ({
      id: person.id,
      name: person.name,
      character: person.character || '',
      photo: tmdbImage(person.profile_path, 'w185'),
    })),
    trailer: pickTrailer(item.videos),
    imdbId: item.external_ids?.imdb_id || null,
    whereToWatch: mapWhereToWatch(item['watch/providers']),
    recommendations: withPosters((item.recommendations?.results ?? []).slice(0, 12).map((entry) => mapItem(entry, media))),
    ...extras,
  };
}

export async function getMovieDetails(id: number) {
  try {
    const data = await tmdb<MoviePayload>(`/movie/${id}`, { append_to_response: 'credits,videos,recommendations,external_ids,watch/providers' });
    return mapDetails(data, 'movie');
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) return null;
    throw error;
  }
}

export async function getSeriesDetails(id: number) {
  try {
    const data = await tmdb<SeriesPayload>(`/tv/${id}`, { append_to_response: 'credits,videos,recommendations,external_ids,watch/providers' });
    return mapDetails(data, 'tv', {
      runtime: data.episode_run_time?.[0] ?? null,
      seasons: data.number_of_seasons,
      episodesCount: data.number_of_episodes,
    });
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) return null;
    throw error;
  }
}

export async function getSeason(id: number, season: number) {
  try {
    const data = await tmdb<{ episodes?: { episode_number: number; name: string; overview: string; still_path?: string | null; runtime?: number | null }[] }>(
      `/tv/${id}/season/${season}`,
    );
    return (data.episodes ?? []).map(
      (episode): Episode => ({
        number: episode.episode_number,
        name: episode.name,
        overview: episode.overview,
        still: tmdbImage(episode.still_path, 'w342'),
        runtime: episode.runtime ?? null,
      }),
    );
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) return [];
    throw error;
  }
}

export async function getTitleCard(media: MediaKind, id: number) {
  try {
    const data = await tmdb<ListItem>(media === 'movie' ? `/movie/${id}` : `/tv/${id}`);
    return mapItem(data, media);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) return null;
    throw error;
  }
}

export async function getTitleCards(keys: string[]) {
  const unique = [...new Set(keys)].slice(0, 24);
  const cards = await Promise.all(
    unique.map(async (key) => {
      const [media, id] = key.split(':');
      if ((media !== 'movie' && media !== 'tv') || !/^\d+$/.test(id)) return null;
      return getTitleCard(media, Number(id));
    }),
  );
  const byId = new Map(cards.filter((card): card is Title => Boolean(card)).map((card) => [card.id, card]));
  return unique.map((key) => byId.get(key)).filter((card): card is Title => Boolean(card));
}
