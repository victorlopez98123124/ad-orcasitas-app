import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { CompetitionMatchCard, type FixtureTeam } from '@/components/CompetitionMatchCard';
import { PageSection, Screen } from '@/components/Screen';
import { config } from '@/config';
import { useAppContent } from '@/hooks/useAppContent';
import { useCompetition } from '@/hooks/useCompetition';
import { getUpcomingMatches, hasScore } from '@/services/competition';
import { mapsSearchUrl, openExternalUrl } from '@/services/links';
import { colors, fonts, radius, spacing } from '@/theme';
import type { CompetitionTeam, Match } from '@/types/competition';
import type { AppContent } from '@/types/app';

type CompetitionView = 'upcoming' | 'standings' | 'results' | 'calendar' | 'teams';

type ResultFixture = {
  key: string;
  match: Match;
  homeTeam?: FixtureTeam;
  awayTeam?: FixtureTeam;
};

const menu: Array<{ key: CompetitionView; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'upcoming', label: 'Próximos', icon: 'calendar-outline' },
  { key: 'standings', label: 'Clasificación', icon: 'podium-outline' },
  { key: 'results', label: 'Resultados', icon: 'checkmark-circle-outline' },
  { key: 'calendar', label: 'Calendario', icon: 'list-outline' },
  { key: 'teams', label: 'Equipos', icon: 'people-outline' },
];

const teamMeta = (team: CompetitionTeam) => {
  const group = team.group.trim();
  return group.includes('·') || !team.label ? group : `${team.label} · ${group}`;
};

export default function CompetitionScreen() {
  const { width } = useWindowDimensions();
  const state = useCompetition();
  const appContent = useAppContent();
  const copy = appContent.competition;
  const [view, setView] = useState<CompetitionView>('upcoming');
  const [teamId, setTeamId] = useState<number>();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [resultsRound, setResultsRound] = useState<number>();
  const team = useMemo<CompetitionTeam | undefined>(
    () => state.data.teams.find((item) => item.id === teamId) ?? state.data.teams[0],
    [state.data.teams, teamId],
  );

  useEffect(() => {
    setResultsRound(undefined);
  }, [team?.id]);

  const matches = useMemo<Match[]>(
    () => team ? [...team.matches].sort((a, b) => `${a.date}T${a.time ?? ''}`.localeCompare(`${b.date}T${b.time ?? ''}`)) : [],
    [team],
  );
  const upcoming = team ? getUpcomingMatches(team) : [];
  const resultRounds = useMemo(() => {
    if (!team) return [];
    const rounds = team.rounds?.filter((round) => round.games.some((game) => hasScore(game.score))).map((round) => round.round);
    const matchRounds = team.matches
      .filter((match): match is Match & { round: number } => match.round != null && hasScore(match.score))
      .map((match) => match.round);
    return [...new Set(rounds?.length ? rounds : matchRounds)].sort((a, b) => a - b);
  }, [team]);
  const currentResultRound = resultRounds.at(-1);
  const activeResultsRound = resultsRound != null && resultRounds.includes(resultsRound) ? resultsRound : currentResultRound;
  const activeResultsIndex = activeResultsRound == null ? -1 : resultRounds.indexOf(activeResultsRound);
  const resultFixtures = useMemo<ResultFixture[]>(() => {
    if (!team || activeResultsRound == null) return [];
    const round = team.rounds?.find((item) => item.round === activeResultsRound);
    if (!round) {
      return team.matches
        .filter((match) => match.round === activeResultsRound && hasScore(match.score))
        .map((match, index) => ({ key: `${match.round}-${match.date}-${index}`, match }));
    }

    const clubs = new Map(team.standings.map((club) => [club.id, club]));
    return round.games
      .filter((game) => hasScore(game.score))
      .map((game, index) => {
        const homeClub = clubs.get(game.homeId);
        const awayClub = clubs.get(game.awayId);
        return {
          key: `${round.round}-${game.date ?? round.date}-${game.homeId}-${game.awayId}-${index}`,
          match: {
            round: round.round,
            date: game.date ?? round.date,
            home: game.homeId === team.id,
            opponent: game.away,
            opponentId: game.awayId,
            score: game.score,
            time: game.time,
            venue: game.venue,
          },
          homeTeam: { id: game.homeId, name: homeClub?.name ?? game.home, crest: homeClub?.crest },
          awayTeam: { id: game.awayId, name: awayClub?.name ?? game.away, crest: awayClub?.crest },
        };
      });
  }, [activeResultsRound, team]);

  return (
    <Screen>
      <BrandHeader
        eyebrow={copy.eyebrow}
        right={
          <View style={styles.headerMeta}>
            <Pressable accessibilityRole="button" accessibilityLabel={team ? `${copy.selectTeam}: ${team.label ?? team.name}` : copy.selectTeam} style={styles.topPicker} onPress={() => setPickerOpen(true)} disabled={!state.data.teams.length}>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.78} style={styles.topPickerValue}>{team?.label ?? team?.name ?? (state.loading ? copy.loading : copy.teamFallback)}</Text>
              <Ionicons name="chevron-down" size={17} color={colors.competitionBlue} />
            </Pressable>
          </View>
        }
      />

      {team ? <CompetitionHero team={team} match={upcoming[0]} copy={copy} /> : null}

      <View style={styles.menu}>
        {[menu.slice(0, 3), menu.slice(3)].map((row, rowIndex) => <View key={rowIndex} style={styles.menuRow}>
          {row.map((item) => {
            const active = view === item.key;
            return (
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={copy.menu[item.key]} key={item.key} onPress={() => setView(item.key)} style={[styles.menuItem, active && styles.menuItemActive]}>
                <Ionicons name={item.icon} size={16} color={active ? colors.red : colors.muted} />
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={[styles.menuText, active && styles.menuTextActive]}>{copy.menu[item.key]}</Text>
              </Pressable>
            );
          })}
        </View>)}
      </View>

      {team ? <View style={styles.content}>
        {view === 'upcoming' ? <MatchSection team={team} matches={upcoming} empty={copy.noUpcoming} showRound roundLabel={copy.round} /> : null}
        {view === 'results' ? <ResultsSection team={team} fixtures={resultFixtures} round={activeResultsRound} hasPrevious={activeResultsIndex > 0} hasNext={activeResultsIndex >= 0 && activeResultsIndex < resultRounds.length - 1} onPrevious={() => setResultsRound(resultRounds[activeResultsIndex - 1])} onNext={() => setResultsRound(resultRounds[activeResultsIndex + 1])} copy={copy} /> : null}
        {view === 'calendar' ? <MatchSection team={team} matches={matches} empty={copy.noCalendar} showRound roundLabel={copy.round} /> : null}
        {view === 'standings' ? <Standings team={team} headers={copy.tableHeaders} compact={width < 760} /> : null}
        {view === 'teams' ? <TeamsMatchday teams={state.data.teams} copy={copy} /> : null}
      </View> : <Text style={styles.muted}>{state.loading ? copy.loading : copy.noTeams}</Text>}

      {state.error ? <Text style={styles.error}>{copy.refreshError}</Text> : null}
      {state.source === 'cache' ? <Text style={styles.cached}>{copy.cacheNotice}</Text> : null}

      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPickerOpen(false)} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{copy.pickerTitle}</Text>
            <ScrollView style={styles.optionList} showsVerticalScrollIndicator>
              {state.data.teams.map((item) => (
                <Pressable accessibilityRole="radio" accessibilityState={{ checked: item.id === team?.id }} accessibilityLabel={`${item.label ?? item.name}, ${teamMeta(item)}`} key={item.id} onPress={() => { setTeamId(item.id); setPickerOpen(false); }} style={[styles.option, item.id === team?.id && styles.optionActive]}>
                  <View style={styles.optionCopy}>
                    <Text style={[styles.optionText, item.id === team?.id && styles.optionTextActive]}>{item.label ?? item.name}</Text>
                    <Text numberOfLines={2} style={styles.optionGroup}>{teamMeta(item)}</Text>
                  </View>
                  {item.id === team?.id ? <Ionicons name="checkmark" size={18} color={colors.red} /> : null}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

function CompetitionHero({ team, match, copy }: { team: CompetitionTeam; match?: Match; copy: AppContent['competition'] }) {
  if (!match) {
    return <View style={styles.hero}><Text style={styles.heroKicker}>{copy.nextMatch}</Text><Text style={styles.heroEmpty}>{copy.noUpcoming}</Text></View>;
  }

  const opponent = team.standings.find((club) => club.id === match.opponentId || club.name === match.opponent);
  const homeName = match.home ? team.name : match.opponent;
  const awayName = match.home ? match.opponent : team.name;
  const homeCrest = match.home ? team.standings.find((club) => club.id === team.id)?.crest : opponent?.crest;
  const awayCrest = match.home ? opponent?.crest : team.standings.find((club) => club.id === team.id)?.crest;

  return <View style={styles.hero}>
    <Text style={styles.heroKicker}>{copy.nextMatch}</Text>
    <View style={styles.duel}>
      <View style={[styles.duelTeam, styles.duelHome]}>
        <Text style={styles.badgeName}>{homeName}</Text>
        <View style={styles.badgeImage}><Crest crest={homeCrest} own={match.home} size={58} light /></View>
      </View>
      <Text style={styles.versus}>{copy.versus}</Text>
      <View style={[styles.duelTeam, styles.duelAway]}>
        <Text style={styles.badgeName}>{awayName}</Text>
        <View style={styles.badgeImage}><Crest crest={awayCrest} own={!match.home} size={58} light /></View>
      </View>
    </View>
    {match.round != null ? <Text style={styles.heroRound}>{copy.round} {match.round}</Text> : null}
    {match.competitionLabel ? <Text style={styles.heroCompetition}>{match.competitionLabel}</Text> : null}
    <Text style={styles.heroDate}>{formatHeroDate(match.date)}{match.time ? ` · ${match.time}` : ''}</Text>
    {match.venue ? <Pressable accessibilityRole="button" accessibilityLabel={`Abrir ubicación: ${match.venue}`} onPress={() => void openExternalUrl(mapsSearchUrl(match.venue as string))} style={styles.heroVenueLink}><Ionicons name="location-outline" size={14} color={colors.competitionSky} /><Text style={styles.heroVenue}>{match.venue}</Text></Pressable> : null}
  </View>;
}

function Crest({ crest, own, size, light = false }: { crest?: string; own: boolean; size: number; light?: boolean }) {
  const appContent = useAppContent();
  const source = crest?.startsWith('http') ? crest : own ? appContent.brand.logoUrl || config.logoUrl : undefined;
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [source]);
  return source && !failed ? <Image onError={() => setFailed(true)} source={{ uri: source }} style={{ width: size, height: size }} resizeMode="contain" /> : own ? <Image source={require('../../assets/splash.png')} style={{ width: size, height: size }} resizeMode="contain" /> : <View style={[styles.crestFallback, { width: size, height: size, borderRadius: size / 2 }]}><Ionicons name="shield-outline" size={size * 0.6} color={light ? colors.competitionSky : colors.competitionBlue} /></View>;
}

const formatHeroDate = (date: string) => {
  const parsed = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? date : new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(parsed);
};

function MatchSection({ team, matches, empty, showRound = false, roundLabel = 'Jornada' }: { team: CompetitionTeam; matches: Match[]; empty: string; showRound?: boolean; roundLabel?: string }) {
  return <PageSection>
    {matches.length ? matches.map((match, index) => <View key={`${match.round}-${match.date}-${match.opponentId ?? match.opponent}-${index}`} style={styles.match}>
      <CompetitionMatchCard team={team} match={match} roundText={showRound ? (match.round != null ? `${roundLabel} ${match.round}` : match.competitionLabel) : undefined} />
    </View>) : <Text style={styles.muted}>{empty}</Text>}
  </PageSection>;
}

function ResultsSection({
  team,
  fixtures,
  round,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
  copy,
}: {
  team: CompetitionTeam;
  fixtures: ResultFixture[];
  round?: number;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  copy: AppContent['competition'];
}) {
  return <PageSection>
    <View style={styles.roundNav}>
      <Pressable disabled={!hasPrevious} onPress={onPrevious} style={styles.roundButton}>
        <Text style={[styles.roundButtonText, !hasPrevious && styles.roundButtonDisabled]}>‹ {copy.previous}</Text>
      </Pressable>
      <Text style={styles.roundCurrent}>{round ? `${copy.round} ${round}` : copy.noRound}</Text>
      <Pressable disabled={!hasNext} onPress={onNext} style={styles.roundButton}>
        <Text style={[styles.roundButtonText, !hasNext && styles.roundButtonDisabled]}>{copy.next} ›</Text>
      </Pressable>
    </View>
    {fixtures.length ? fixtures.map((fixture) => <View key={fixture.key} style={styles.match}><CompetitionMatchCard team={team} match={fixture.match} homeTeam={fixture.homeTeam} awayTeam={fixture.awayTeam} roundText={fixture.match.round != null ? `${copy.round} ${fixture.match.round}` : fixture.match.competitionLabel} /></View>) : <Text style={styles.muted}>{copy.noResults}</Text>}
  </PageSection>;
}

function Standings({ team, headers, compact }: { team: CompetitionTeam; headers: readonly string[]; compact: boolean }) {
  if (compact) return <PageSection>
    <View style={styles.mobileTable}>
      <View style={[styles.mobileStandingRow, styles.tableHeader]}>
        <Text style={styles.mobilePosition}>{headers[0] ?? 'POS.'}</Text>
        <View style={styles.mobileClubCell}><Text numberOfLines={1} style={styles.mobileClubHeader}>{headers[1] ?? 'EQUIPO'}</Text></View>
        {headers.slice(2, 9).map((label) => <Text key={label} numberOfLines={1} style={styles.mobileStatHeader}>{label}</Text>)}
      </View>
      {team.standings.map((club, index) => <View key={club.id} style={[styles.mobileStandingRow, club.id === team.id && styles.highlight]}>
        <Text style={styles.mobilePosition}>{club.position ?? index + 1}</Text>
        <View style={styles.mobileClubCell}>
          <Crest crest={club.crest} own={club.id === team.id} size={20} />
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72} style={styles.mobileClubName}>{club.name}</Text>
        </View>
        {Array.from({ length: 7 }, (_, statIndex) => <Text key={statIndex} style={styles.mobileStatValue}>{club.stats?.[statIndex] ?? '-'}</Text>)}
      </View>)}
    </View>
  </PageSection>;

  return <PageSection>
    <View style={styles.table}>
      <View style={[styles.tableRow, styles.tableHeader]}><Text style={styles.position}>{headers[0] ?? 'POS.'}</Text><View style={styles.clubCell}><Text style={styles.club}>{headers[1] ?? 'EQUIPO'}</Text></View>{headers.slice(2, 9).map((label) => <Text key={label} style={styles.stat}>{label}</Text>)}</View>
      {team.standings.map((club, index) => <View key={club.id} style={[styles.tableRow, club.id === team.id && styles.highlight]}><Text style={styles.position}>{club.position ?? index + 1}</Text><View style={styles.clubCell}><Crest crest={club.crest} own={club.id === team.id} size={24} /><Text numberOfLines={1} style={styles.club}>{club.name}</Text></View>{[0, 1, 2, 3, 4, 5, 6].map((statIndex) => <Text key={statIndex} style={styles.stat}>{club.stats?.[statIndex] ?? '-'}</Text>)}</View>)}
    </View>
  </PageSection>;
}

function TeamsMatchday({ teams, copy }: { teams: CompetitionTeam[]; copy: AppContent['competition'] }) {
  return <PageSection>
    <View style={styles.teamsSummary}>
      {teams.map((team) => {
        const playedRounds = [...new Set(team.matches
          .filter((match): match is Match & { round: number } => match.round != null && hasScore(match.score))
          .map((match) => match.round))].sort((a, b) => b - a);
        const lastRound = playedRounds[0];
        const futureRounds = [...new Set(team.matches
          .filter((match): match is Match & { round: number } => match.round != null && !hasScore(match.score) && (lastRound == null || match.round > lastRound))
          .map((match) => match.round))].sort((a, b) => a - b);
        const nextRound = futureRounds[0];
        const played = lastRound == null ? [] : team.matches.filter((match) => match.round === lastRound && hasScore(match.score));
        const next = nextRound == null ? [] : team.matches.filter((match) => match.round === nextRound);
        return <View key={team.id} style={styles.teamSummary}>
          <View style={styles.teamSummaryHeader}><View style={styles.teamBadge}><Crest crest={team.standings.find((club) => club.id === team.id)?.crest} own size={28} /></View><View style={styles.teamCopy}><Text style={styles.teamName}>{team.label ?? team.name}</Text><Text style={styles.teamGroup}>{teamMeta(team)}</Text></View></View>
          {played.length ? <><Text style={styles.roundLabel}>{copy.round} {lastRound} · {copy.played}</Text>{played.map((match, index) => <CompetitionMatchCard key={`played-${match.date}-${match.opponentId ?? match.opponent}-${index}`} team={team} match={match} />)}</> : null}
          {next.length ? <><Text style={styles.roundLabel}>{copy.round} {nextRound} · {copy.upcomingLabel}</Text>{next.map((match, index) => <CompetitionMatchCard key={`next-${match.date}-${match.opponentId ?? match.opponent}-${index}`} team={team} match={match} />)}</> : null}
          {!played.length && !next.length ? <Text style={styles.muted}>{copy.noTeams}</Text> : null}
        </View>;
      })}
    </View>
  </PageSection>;
}

const styles = StyleSheet.create({
  headerMeta: { flex: 1, minWidth: 0, alignItems: 'flex-end', gap: 2 },
  topPicker: { width: '100%', maxWidth: 168, minHeight: 48, backgroundColor: colors.white, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: '#B9CFE1' },
  topPickerCopy: { flex: 1, minWidth: 0 },
  topPickerValue: { color: colors.competitionInk, fontFamily: fonts.semiBold, fontSize: 11 },
  topPickerMeta: { color: '#47617B', fontFamily: fonts.regular, fontSize: 9, marginTop: 1 },
  hero: { backgroundColor: colors.competitionNavy, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.md, borderBottomWidth: 3, borderBottomColor: colors.competitionSky },
  heroKicker: { color: colors.competitionSky, fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1.4, textAlign: 'center', marginBottom: spacing.md },
  heroEmpty: { color: colors.white, fontFamily: fonts.semiBold, textAlign: 'center' },
  duel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  duelTeam: { flex: 1, minWidth: 0, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  duelHome: {},
  duelAway: {},
  badgeImage: { width: 62, height: 62, alignItems: 'center', justifyContent: 'center' },
  badgeName: { width: '100%', color: colors.white, fontFamily: fonts.bold, fontSize: 11, lineHeight: 15, textAlign: 'center' },
  versus: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.competitionSky, color: colors.competitionNavy, fontFamily: fonts.extraBold, fontSize: 12, lineHeight: 42, textAlign: 'center', textAlignVertical: 'center', overflow: 'hidden' },
  heroCompetition: { color: colors.competitionSky, fontFamily: fonts.semiBold, textAlign: 'center', marginTop: spacing.md },
  heroRound: { color: colors.white, fontFamily: fonts.bold, fontSize: 12, textAlign: 'center', marginTop: spacing.sm },
  heroDate: { color: colors.white, fontFamily: fonts.bold, textAlign: 'center', marginTop: spacing.xs },
  heroVenueLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: spacing.xs },
  heroVenue: { color: '#D4E6F3', fontFamily: fonts.regular, fontSize: 11, lineHeight: 15, textAlign: 'center', marginTop: spacing.xs },
  menu: { width: '100%', gap: spacing.xs, marginTop: spacing.sm },
  menuRow: { flexDirection: 'row', gap: spacing.xs },
  menuItem: { flex: 1, minWidth: 0, minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.xs, borderWidth: 1, borderColor: colors.competitionLine, borderRadius: radius.sm, backgroundColor: '#E8F1F9' },
  menuItemActive: { backgroundColor: colors.white },
  menuText: { flexShrink: 1, color: '#204663', fontFamily: fonts.semiBold, fontSize: 11, textAlign: 'center' },
  menuTextActive: { color: '#0B6098' },
  content: { minHeight: 320 },
  match: { marginBottom: spacing.sm },
  muted: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 20 },
  roundNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.competitionLine },
  roundButton: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  roundButtonText: { color: colors.competitionBlue, fontFamily: fonts.bold, fontSize: 12 },
  roundButtonDisabled: { color: '#A8B8C6' },
  roundCurrent: { color: colors.competitionInk, fontFamily: fonts.bold, fontSize: 15 },
  table: { width: '100%', minWidth: 700, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.competitionLine, overflow: 'hidden' },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.competitionLine },
  tableHeader: { backgroundColor: '#E8F1F9' },
  highlight: { backgroundColor: '#D5EFFF' },
  position: { width: 44, color: '#47617B', fontFamily: fonts.bold, fontSize: 11 },
  clubCell: { flex: 1, minWidth: 300, flexDirection: 'row', alignItems: 'center', gap: 6 },
  club: { flex: 1, color: colors.competitionInk, fontFamily: fonts.medium, fontSize: 12 },
  stat: { width: 42, textAlign: 'center', color: colors.competitionInk, fontFamily: fonts.bold, fontSize: 12 },
  mobileTable: { width: '100%', overflow: 'hidden', borderWidth: 1, borderColor: colors.competitionLine, borderRadius: radius.md, backgroundColor: colors.white },
  mobileStandingRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5, borderBottomWidth: 1, borderBottomColor: colors.competitionLine },
  mobilePosition: { width: 24, color: '#47617B', fontFamily: fonts.bold, fontSize: 9, textAlign: 'center' },
  mobileClubCell: { flex: 5, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 2 },
  mobileClubHeader: { color: colors.competitionInk, fontFamily: fonts.bold, fontSize: 8 },
  mobileClubName: { flex: 1, color: colors.competitionInk, fontFamily: fonts.medium, fontSize: 9, lineHeight: 11 },
  mobileStatHeader: { flex: 0.9, minWidth: 0, color: colors.competitionInk, fontFamily: fonts.bold, fontSize: 7, textAlign: 'center' },
  mobileStatValue: { flex: 0.9, minWidth: 0, color: colors.competitionInk, fontFamily: fonts.bold, fontSize: 9, textAlign: 'center' },
  crestFallback: { backgroundColor: '#EAF3FB', alignItems: 'center', justifyContent: 'center' },
  teamsSummary: { gap: spacing.md, marginTop: spacing.md },
  teamSummary: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.competitionLine, borderRadius: radius.md, overflow: 'hidden' },
  teamSummaryHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, backgroundColor: '#EAF1F8' },
  roundLabel: { color: '#204E78', fontFamily: fonts.bold, fontSize: 12, paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xs },
  teamCard: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.competitionLine, padding: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  teamCardActive: { borderColor: colors.competitionBlue, backgroundColor: '#EAF3FB' },
  teamBadge: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.competitionLine, alignItems: 'center', justifyContent: 'center' },
  teamCopy: { flex: 1 },
  teamName: { color: colors.ink, fontFamily: fonts.bold },
  teamGroup: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11, marginTop: 2 },
  error: { color: colors.redDark, fontFamily: fonts.regular, fontSize: 12, marginTop: spacing.lg },
  cached: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12, marginTop: spacing.md, textAlign: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(16, 28, 48, 0.55)', justifyContent: 'flex-end' },
  modalCard: { maxHeight: '82%', backgroundColor: colors.white, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  modalTitle: { color: colors.competitionInk, fontFamily: fonts.bold, fontSize: 20, marginBottom: spacing.sm },
  optionList: { maxHeight: 440 },
  option: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.competitionLine, paddingVertical: spacing.xs },
  optionCopy: { flex: 1, minWidth: 0 },
  optionActive: { backgroundColor: '#EAF3FB' },
  optionText: { color: colors.competitionInk, fontFamily: fonts.medium },
  optionGroup: { color: colors.muted, fontFamily: fonts.regular, fontSize: 10, marginTop: 2 },
  optionTextActive: { color: colors.competitionBlue, fontFamily: fonts.bold },
});
