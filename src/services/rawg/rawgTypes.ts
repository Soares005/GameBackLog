export type RawgGenre = {
  id: number;
  name: string;
  slug: string;
};

export type RawgPlatform = {
  id: number;
  name: string;
  slug: string;
};

export type RawgGame = {
  id: number;
  name: string;
  background_image: string | null;
  released: string | null;
  rating: number | null;
  metacritic: number | null;
  description: string | null;
  genres: RawgGenre[];
  platforms: { platform: RawgPlatform }[];
};

export type RawgGamesResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: RawgGame[];
};
