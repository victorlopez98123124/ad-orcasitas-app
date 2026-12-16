import { StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { PageSection, Screen } from '@/components/Screen';
import { useClubContent } from '@/hooks/useClubContent';
import { useAppContent } from '@/hooks/useAppContent';
import { colors, fonts, radius, spacing } from '@/theme';

export default function ClubScreen() {
  const content = useClubContent();
  const appContent = useAppContent();

  return (
    <Screen>
      <BrandHeader eyebrow={appContent.club.eyebrow} />
      <View style={styles.hero}>
        <Text style={styles.kicker}>{appContent.club.kicker}</Text>
        <Text style={styles.heroTitle}>{content.motto}</Text>
        <Text style={styles.heroCopy}>{content.description}</Text>
      </View>

      <PageSection>
        <Text style={styles.sectionTitle}>{appContent.club.historyTitle}</Text>
        <View style={styles.historyCard}>
          <Text style={styles.year}>{appContent.club.foundedYear}</Text>
          <View style={styles.historyCopy}>
            <Text style={styles.cardTitle}>{appContent.club.historyCardTitle}</Text>
            <Text style={styles.historyText}>{content.historySummary}</Text>
          </View>
        </View>
      </PageSection>

      <PageSection>
        <Text style={styles.sectionTitle}>{appContent.club.communityTitle}</Text>
        <View style={styles.clubCard}>
          {appContent.club.communityParagraphs.map((paragraph, index) => <Text key={`community-${index}`} style={styles.cardCopy}>{paragraph}</Text>)}
          <View style={styles.recognition}>
            <Text style={styles.recognitionLabel}>{appContent.club.recognitionLabel}</Text>
            <Text style={styles.recognitionText}>{appContent.club.recognitionText}</Text>
          </View>
        </View>
      </PageSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.red, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.lg, borderBottomWidth: 6, borderBottomColor: colors.yellow },
  kicker: { color: colors.yellow, fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1.3 },
  heroTitle: { color: colors.white, fontFamily: fonts.extraBold, fontSize: 30, lineHeight: 36, marginTop: spacing.sm },
  heroCopy: { color: '#FCEEEB', fontFamily: fonts.regular, lineHeight: 21, marginTop: spacing.md },
  sectionTitle: { color: colors.navy, fontFamily: fonts.bold, fontSize: 20, marginBottom: spacing.sm },
  historyCard: { backgroundColor: colors.navy, borderRadius: radius.md, padding: spacing.md, flexDirection: 'row', gap: spacing.md, borderLeftWidth: 5, borderLeftColor: colors.yellow },
  year: { color: colors.yellow, fontFamily: fonts.extraBold, fontSize: 28 },
  historyCopy: { flex: 1 },
  clubCard: { backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.line },
  cardTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: 17 },
  cardCopy: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 21, marginTop: spacing.xs },
  historyText: { color: '#E1EBF5', fontFamily: fonts.regular, lineHeight: 21, marginTop: spacing.xs },
  recognition: { backgroundColor: '#FFF8D9', borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md, borderLeftWidth: 4, borderLeftColor: colors.yellow },
  recognitionLabel: { color: colors.red, fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.8 },
  recognitionText: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 18, marginTop: 2 },
});
