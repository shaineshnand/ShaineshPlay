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

export type TitleDetails = Title & {
  runtime: number | null;
  genres: { id: number; name: string }[];
  cast: CastMember[];
  trailer: string | null;
  recommendations: Title[];
  seasons?: number;
  episodesCount?: number;
};

export type Genre = { id: number; name: string };
