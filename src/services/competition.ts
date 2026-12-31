import { config } from '@/config';
import { fetchRemoteJson, isRecord, readCachedJson, writeCachedJson } from '@/services/remote';
import type {
  CompetitionData,
  CompetitionLoadResult,
  CompetitionTeam,
  CompetitionRound,
  Match,
  RoundGame,
  Score,
  StandingClub,
} from '@/types/competition';

const isScoreValue = (value: unknown): value is Score | null | undefined => (
  value == null || (
    Array.isArray(value)
    && value.length === 2
    && value.every((item) => typeof item === 'number' && Number.isFinite(item))
  )
);

const isMatch = (value: unknown): value is Match => {
  if (!isRecord(value)) return false;
  return (value.round == null || (typeof value.round === 'number' && Number.isFinite(value.round)))
    && typeof value.date === 'string'
    && typeof value.home === 'boolean'
    && typeof value.opponent === 'string'
    && (value.opponentId == null || typeof value.opponentId === 'number')
    && isScoreValue(value.score)
    && (value.time == null || typeof value.time === 'string')
    && (value.venue == null || typeof value.venue === 'string')
    && (value.competitionLabel == null || typeof value.competitionLabel === 'string');
};

const isStandingClub = (value: unknown): value is StandingClub => {
  if (!isRecord(value)) return false;
  return typeof value.id === 'number'
    && typeof value.name === 'string'
    && (value.position == null || typeof value.position === 'number')
    && (value.crest == null || typeof value.crest === 'string')
    && Array.isArray(value.stats)
    && value.stats.every((stat) => typeof stat === 'number' && Number.isFinite(stat));
};

const isRoundGame = (value: unknown): value is RoundGame => {
  if (!isRecord(value)) return false;
  return typeof value.homeId === 'number'
    && typeof value.home === 'string'
    && typeof value.awayId === 'number'
    && typeof value.away === 'string'
    && isScoreValue(value.score)
    && (value.codacta == null || typeof value.codacta === 'string')
    && (value.date == null || typeof value.date === 'string')
    && (value.time == null || typeof value.time === 'string')
    && (value.venue == null || typeof value.venue === 'string');
};

const isCompetitionRound = (value: unknown): value is CompetitionRound => {
  if (!isRecord(value)) return false;
  return typeof value.round === 'number'
    && typeof value.date === 'string'
    && (value.startsOn == null || typeof value.startsOn === 'string')
    && Array.isArray(value.games)
    && value.games.every(isRoundGame);
};

const isCompetitionTeam = (value: unknown): value is CompetitionTeam => {
  if (!isRecord(value)) return false;
  return typeof value.id === 'number'
    && typeof value.name === 'string'
    && typeof value.group === 'string'
    && (value.label == null || typeof value.label === 'string')
    && Array.isArray(value.matches)
    && value.matches.every(isMatch)
    && Array.isArray(value.standings)
    && value.standings.every(isStandingClub)
    && (value.rounds == null || (Array.isArray(value.rounds) && value.rounds.every(isCompetitionRound)));
};

const isCompetitionData = (value: unknown): value is CompetitionData => {
  if (!isRecord(value)) return false;
  return (value.updated == null || typeof value.updated === 'string')
    && Array.isArray(value.teams)
    && value.teams.every(isCompetitionTeam);
};

export async function loadCompetitionData(): Promise<CompetitionLoadResult> {
  try {
    const remote: unknown = await fetchRemoteJson(config.competitionUrl);
    if (!isCompetitionData(remote)) throw new Error('Formato de competición no válido');
    await writeCachedJson(config.competitionCacheKey, remote);
    return { data: remote, source: 'remote', updatedAt: remote.updated };
  } catch {
    const cached = await readCachedJson(config.competitionCacheKey, isCompetitionData);
    if (cached) {
      return { data: cached, source: 'cache', updatedAt: cached.updated };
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
