import { Ionicons } from '@expo/vector-icons';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppContent } from '@/hooks/useAppContent';
import type { CompetitionTeam, Match } from '@/types/competition';
import { colors, fonts, radius, spacing } from '@/theme';

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Europe/Madrid',
});

const formatDate = (date: string) => dateFormatter.format(new Date(`${date}T12:00:00Z`));

export type FixtureTeam = { id?: number; name: string; crest?: string };

export function CompetitionMatchCard({
  match,
  team,
  homeTeam,
  awayTeam,
}: {
  match: Match;
  team?: CompetitionTeam;
  homeTeam?: FixtureTeam;
  awayTeam?: FixtureTeam;
}) {
  const appContent = useAppContent();
  const hasScore = Array.isArray(match.score) && match.score.length === 2;
  const own = team?.standings.find((club) => club.id === team.id);
  const opponent = team?.standings.find((club) => club.id === match.opponentId || club.name === match.opponent);
  const fallbackHome = match.home ? { id: team?.id, name: team?.name ?? 'A.D. Orcasitas', crest: own?.crest } : { id: match.opponentId, name: match.opponent, crest: opponent?.crest };
  const fallbackAway = match.home ? { id: match.opponentId, name: match.opponent, crest: opponent?.crest } : { id: team?.id, name: team?.name ?? 'A.D. Orcasitas', crest: own?.crest };
  const home = homeTeam ?? fallbackHome;
  const away = awayTeam ?? fallbackAway;
  const homeIsOwn = team?.id != null && home.id === team.id;
  const awayIsOwn = team?.id != null && away.id === team.id;
  const mapsUrl = match.venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(match.venue)}` : undefined;

  return (
    <View style={styles.row}>
      <View style={styles.fixture}>
        <View style={[styles.compactTeam, styles.homeTeam]}>
          <Text style={[styles.team, homeIsOwn && styles.ownTeam]} numberOfLines={1}>{home.name}</Text>
          <Crest crest={home.crest} own={homeIsOwn} size={28} logoUrl={appContent.brand.logoUrl} />
        </View>
        <Text style={[styles.score, hasScore && styles.publishedScore]}>{hasScore ? `${match.score?.[0]} - ${match.score?.[1]}` : '—'}</Text>
        <View style={[styles.compactTeam, styles.awayTeam]}>
          <Crest crest={away.crest} own={awayIsOwn} size={28} logoUrl={appContent.brand.logoUrl} />
          <Text style={[styles.team, awayIsOwn && styles.ownTeam]} numberOfLines={1}>{away.name}</Text>
        </View>
      </View>
      <View style={styles.details}>
        <View style={styles.metaItem}><Ionicons name="calendar-outline" size={13} color={colors.competitionBlue} /><Text style={styles.detail}>{formatDate(match.date)}{match.time ? ` · ${match.time}` : ''}</Text></View>
        {mapsUrl ? <Pressable onPress={() => void Linking.openURL(mapsUrl).catch(() => undefined)} style={styles.metaItem}><Ionicons name="location-outline" size={13} color={colors.competitionBlue} /><Text style={styles.venue} numberOfLines={2}>{match.venue}</Text></Pressable> : <View style={styles.metaItem}><Ionicons name="flag-outline" size={13} color={colors.competitionBlue} /><Text style={styles.detail}>{match.home ? 'Local' : 'Visitante'}</Text></View>}
      </View>
    </View>
  );
}

function Crest({ crest, own, size, logoUrl }: { crest?: string; own: boolean; size: number; logoUrl: string }) {
  const source = crest?.startsWith('http') ? crest : own ? logoUrl : undefined;
  return source ? <Image source={{ uri: source }} style={{ width: size, height: size }} resizeMode="contain" /> : <View style={[styles.crestFallback, { width: size, height: size, borderRadius: size / 2 }]}><Ionicons name="shield-outline" size={size * 0.65} color={colors.competitionBlue} /></View>;
}

const styles = StyleSheet.create({
  row: { backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.competitionLine, padding: spacing.md, gap: spacing.sm },
  fixture: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  compactTeam: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  homeTeam: { justifyContent: 'flex-end' },
  awayTeam: { justifyContent: 'flex-start' },
  team: { flexShrink: 1, color: colors.competitionInk, fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 16 },
  ownTeam: { fontFamily: fonts.bold },
  crestFallback: { backgroundColor: '#EAF3FB', alignItems: 'center', justifyContent: 'center' },
  score: { minWidth: 44, backgroundColor: '#E8F1F9', color: colors.competitionInk, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 5, textAlign: 'center', fontFamily: fonts.bold, fontSize: 13 },
  publishedScore: { backgroundColor: '#EAF1F8' },
  details: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  metaItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, minWidth: 0, flexShrink: 1 },
  detail: { color: '#47617B', fontFamily: fonts.regular, fontSize: 10, lineHeight: 14 },
  venue: { color: colors.competitionBlue, fontFamily: fonts.semiBold, fontSize: 10, textAlign: 'center', flexShrink: 1 },
});
