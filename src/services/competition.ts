import AsyncStorage from '@react-native-async-storage/async-storage';

import { config } from '@/config';
import type {
  CompetitionData,
  CompetitionLoadResult,
  CompetitionTeam,
} from '@/types/competition';

const isCompetitionData = (value: unknown): value is CompetitionData => {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<CompetitionData>;
  return Array.isArray(data.teams) && data.teams.every((team) => {
    const item = team as Partial<CompetitionTeam>;
    return typeof item.id === 'number'
      && typeof item.name === 'string'
      && Array.isArray(item.matches)
      && Array.isArray(item.standings);
  });
};

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json() as Promise<T>;
};

export async function loadCompetitionData(): Promise<CompetitionLoadResult> {
  try {
    const remote = await fetchJson<unknown>(config.competitionUrl);
    if (!isCompetitionData(remote)) throw new Error('Formato de competición no válido');
    await AsyncStorage.setItem(config.competitionCacheKey, JSON.stringify(remote));
    return { data: remote, source: 'remote', updatedAt: remote.updated };
  } catch {
    const cached = await AsyncStorage.getItem(config.competitionCacheKey);
    if (cached) {
      const parsed: unknown = JSON.parse(cached);
      if (isCompetitionData(parsed)) {
        return { data: parsed, source: 'cache', updatedAt: parsed.updated };
      }
    }
    return { data: { teams: [] }, source: 'fallback' };
  }
}

export const hasScore = (score?: number[] | null): score is [number, number] =>
  Array.isArray(score)
  && score.length === 2
  && score.every((value) => Number.isFinite(Number(value)));

export const getUpcomingMatches = (team: CompetitionTeam, limit = 3) => team.matches
  .filter((match) => !hasScore(match.score))
  .sort((a, b) => `${a.date}T${a.time ?? '99:99'}`.localeCompare(`${b.date}T${b.time ?? '99:99'}`))
  .slice(0, limit);

export const getRecentMatches = (team: CompetitionTeam, limit = 3) => team.matches
  .filter((match) => hasScore(match.score))
  .sort((a, b) => `${b.date}T${b.time ?? ''}`.localeCompare(`${a.date}T${a.time ?? ''}`))
  .slice(0, limit);
