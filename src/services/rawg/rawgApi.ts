import type { RawgGame, RawgGamesResponse } from './rawgTypes';

const BASE_URL = 'https://api.rawg.io/api';

const getApiKey = (): string => {
  const key = (process.env as { EXPO_PUBLIC_RAWG_API_KEY?: string }).EXPO_PUBLIC_RAWG_API_KEY;
  if (!key) {
    throw new Error(
      'EXPO_PUBLIC_RAWG_API_KEY não configurada. Crie um ficheiro .env a partir do ficheiro .env.example e defina a sua chave da API da RAWG.',
    );
  }
  return key;
};

const handleResponse = async (response: Response): Promise<unknown> => {
  if (!response.ok) {
    throw new Error(`Erro da API RAWG (${response.status})`);
  }
  return response.json();
};

export function stripHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export const rawgApi = {
  async searchGames(query: string, pageSize = 20): Promise<RawgGamesResponse> {
    const key = getApiKey();
    const response = await fetch(
      `${BASE_URL}/games?key=${key}&search=${encodeURIComponent(query)}&page_size=${pageSize}`,
    );
    return (await handleResponse(response)) as RawgGamesResponse;
  },

  async getTopRated(pageSize = 10): Promise<RawgGamesResponse> {
    const key = getApiKey();
    const response = await fetch(
      `${BASE_URL}/games?key=${key}&ordering=-rating&page_size=${pageSize}`,
    );
    return (await handleResponse(response)) as RawgGamesResponse;
  },

  async getGameDetails(gameId: number): Promise<RawgGame> {
    const key = getApiKey();
    const response = await fetch(`${BASE_URL}/games/${gameId}?key=${key}`);
    return (await handleResponse(response)) as RawgGame;
  },
};
