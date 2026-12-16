import { StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { PageSection, Screen } from '@/components/Screen';
import { useClubContent } from '@/hooks/useClubContent';
import { useAppContent } from '@/hooks/useAppContent';
import { colors, fonts, radius, spacing } from '@/theme';

export default function HistoryScreen() {
  const content = useClubContent();
  const appContent = useAppContent();
  return (
    <Screen>
      <BrandHeader eyebrow={appContent.history.eyebrow} />
      <PageSection>
        <Text style={styles.title}>{appContent.history.title}</Text>
        <Text style={styles.copy}>{content.historySummary}</Text>
      </PageSection>
      <View style={styles.timelineCard}>
        <Text style={styles.year}>{appContent.history.foundedYear}</Text>
        <View style={styles.timelineCopy}>
        <Text style={styles.featureTitle}>{appContent.history.featureTitle}</Text>
        <Text style={styles.featureCopy}>{appContent.history.featureCopy}</Text>
        </View>
      </View>
      <View style={styles.feature}>
        <Text style={styles.featureMark}>{appContent.history.featureMark}</Text>
        <Text style={styles.featureTitleDark}>{appContent.history.featureTitle}</Text>
        <Text style={styles.featureCopyDark}>{appContent.history.featureCopy}</Text>
      </View>
      <PageSection>
        <Text style={styles.sectionTitle}>{appContent.history.nextTitle}</Text>
        <Text style={styles.copy}>{appContent.history.nextCopy}</Text>
      </PageSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.navy, fontFamily: fonts.extraBold, fontSize: 28, lineHeight: 36 },
  copy: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 22, marginTop: spacing.sm },
  timelineCard: { backgroundColor: colors.red, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.lg, flexDirection: 'row', gap: spacing.md, borderBottomWidth: 5, borderBottomColor: colors.yellow },
  year: { color: colors.yellow, fontFamily: fonts.extraBold, fontSize: 28 },
  timelineCopy: { flex: 1 },
  feature: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: spacing.md, marginTop: spacing.md },
  featureMark: { color: colors.red, fontFamily: fonts.bold, fontSize: 11, letterSpacing: 0.8 },
  featureTitle: { color: colors.white, fontFamily: fonts.bold, fontSize: 18, marginTop: spacing.xs },
  featureCopy: { color: '#FCEEEB', fontFamily: fonts.regular, lineHeight: 21, marginTop: spacing.xs },
  featureTitleDark: { color: colors.ink, fontFamily: fonts.bold, fontSize: 18, marginTop: spacing.xs },
  featureCopyDark: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 21, marginTop: spacing.xs },
  sectionTitle: { color: colors.navy, fontFamily: fonts.bold, fontSize: 20 },
});
