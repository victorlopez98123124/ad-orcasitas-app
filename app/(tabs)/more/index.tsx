import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { PageSection, Screen } from '@/components/Screen';
import { useMoreContent } from '@/hooks/useMoreContent';
import { useAppContent } from '@/hooks/useAppContent';
import { useNews } from '@/hooks/useNews';
import { colors, fonts, radius, spacing } from '@/theme';

export default function MoreIndexScreen() {
  const router = useRouter();
  const { sections } = useMoreContent();
  const news = useNews();
  const appContent = useAppContent();

  return (
    <Screen>
      <BrandHeader eyebrow={appContent.more.eyebrow} />
      <PageSection>
        <Text style={styles.title}>{appContent.more.indexTitle}</Text>
        <Text style={styles.copy}>{appContent.more.indexIntro}</Text>
      </PageSection>
      <View style={styles.menuCard}>
        <Pressable accessibilityRole="button" accessibilityLabel={news.title} onPress={() => router.push('/more/news')} style={styles.row}>
          <View style={styles.marker}><Ionicons name="newspaper-outline" size={16} color={colors.red} /></View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowLabel}>{news.title}</Text>
            <Text numberOfLines={1} style={styles.rowSummary}>{news.intro}</Text>
          </View>
          <Ionicons name="chevron-forward" size={19} color={colors.red} />
        </Pressable>
        {sections.map((section, index) => (
          <Pressable accessibilityRole="button" accessibilityLabel={section.label} key={section.key} onPress={() => router.push(`/more/${section.key}`)} style={[styles.row, index === sections.length - 1 && styles.lastRow]}>
            <View style={styles.marker}><Ionicons name={safeIcon(section.icon)} size={16} color={colors.red} /></View>
            <View style={styles.rowCopy}>
              <Text style={styles.rowLabel}>{section.label}</Text>
              <Text numberOfLines={1} style={styles.rowSummary}>{section.intro}</Text>
            </View>
            <Ionicons name="chevron-forward" size={19} color={colors.red} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function safeIcon(value: string): keyof typeof Ionicons.glyphMap {
  return value in Ionicons.glyphMap ? value as keyof typeof Ionicons.glyphMap : 'document-text-outline';
}

const styles = StyleSheet.create({
  title: { color: colors.navy, fontFamily: fonts.extraBold, fontSize: 28, lineHeight: 36 },
  copy: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 22, marginTop: spacing.sm },
  menuCard: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, paddingHorizontal: spacing.md, marginTop: spacing.lg },
  row: { minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  lastRow: { borderBottomWidth: 0 },
  marker: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FCEEEB', alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, minWidth: 0 },
  rowLabel: { color: colors.ink, fontFamily: fonts.semiBold },
  rowSummary: { color: colors.muted, fontFamily: fonts.regular, fontSize: 10, lineHeight: 15, marginTop: 2 },
});
