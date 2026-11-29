export type MediaKind = 'movie' | 'tv';

export type Title = {
  id: string;
  tmdbId: number;
  media: MediaKind;
  title: string;
  year: string;
  overview: string;
  poster: string | null;
  backdrop: string | null;
  rating: number;
};

export type CastMember = {
  id: number;
  name: string;
  character: string;
  photo: string | null;
};

export type Episode = {
  number: number;
  name: string;
  overview: string;
  still: string | null;
  runtime: number | null;
};

export type WatchOffer = {
  id: number;
  name: string;
  logo: string | null;
};

export type WhereToWatch = {
  region: string;
  link: string | null;
  stream: WatchOffer[];
  free: WatchOffer[];
  rent: WatchOffer[];
  buy: WatchOffer[];
};

export type TitleDetails = Title & {
  runtime: number | null;
  genres: { id: number; name: string }[];
  cast: CastMember[];
  trailer: string | null;
  imdbId: string | null;
  whereToWatch: WhereToWatch;
  recommendations: Title[];
  seasons?: number;
  episodesCount?: number;
};

export type Genre = { id: number; name: string };
