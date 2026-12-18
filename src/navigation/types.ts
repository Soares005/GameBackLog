import type { StackNavigationProp, StackScreenProps } from '@react-navigation/stack';
import type { RawgGame } from '../services/rawg/rawgTypes';
import type { LibraryEntry } from '../features/library/types';

export type RootStackParamList = {
  Home: undefined;
  Discover: undefined;
  Library: undefined;
  GameDetails: { game: RawgGame };
  ManageLibraryEntry: { game: RawgGame; entry?: LibraryEntry };
};

export type NavigationProp = StackNavigationProp<RootStackParamList>;
export type ScreenProps<T extends keyof RootStackParamList> = StackScreenProps<RootStackParamList, T>;
