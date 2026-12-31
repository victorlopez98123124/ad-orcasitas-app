export type Score = [number, number];

export type Match = {
  round: number | null;
  date: string;
  home: boolean;
  opponent: string;
  opponentId?: number;
  score?: Score | null;
  time?: string;
  venue?: string;
  competitionLabel?: string;
};

export type StandingClub = {
  id: number;
  name: string;
  position?: number;
  crest?: string;
  stats: number[];
};

export type RoundGame = {
  codacta?: string;
  date?: string;
  time?: string;
  homeId: number;
  home: string;
  awayId: number;
  away: string;
  score?: Score | null;
  venue?: string;
};

export type CompetitionRound = {
  round: number;
  date: string;
  startsOn?: string;
  games: RoundGame[];
};

export type CompetitionTeam = {
  id: number;
  label?: string;
  name: string;
  group: string;
  matches: Match[];
  standings: StandingClub[];
  rounds?: CompetitionRound[];
};

export type CompetitionData = {
  updated?: string;
  teams: CompetitionTeam[];
};

export type CompetitionLoadResult = {
  data: CompetitionData;
  source: 'remote' | 'cache' | 'fallback';
  updatedAt?: string;
};
