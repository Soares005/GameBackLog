import type { RawgGame } from '../../services/rawg/rawgTypes';

export type LibraryStatus = 'Quero jogar' | 'A jogar' | 'Terminado' | 'Abandonado';

export type LibraryEntry = {
  gameId: number;
  game: RawgGame;
  status: LibraryStatus;
  platform: string;
  personalRating: number | null;
  review: string;
};

export const LIBRARY_STATUSES: readonly LibraryStatus[] = [
  'Quero jogar',
  'A jogar',
  'Terminado',
  'Abandonado',
];
