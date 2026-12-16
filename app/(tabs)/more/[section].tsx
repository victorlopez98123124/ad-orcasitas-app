import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { PageSection, Screen } from '@/components/Screen';
import { type MoreSponsor } from '@/data/more';
import { useMoreContent } from '@/hooks/useMoreContent';
import { useAppContent } from '@/hooks/useAppContent';
import { colors, fonts, radius, spacing } from '@/theme';

export default function MoreDetailScreen() {
  const router = useRouter();
  const { section: sectionParam } = useLocalSearchParams<{ section?: string }>();
  const { sections } = useMoreContent();
  const appContent = useAppContent();
  const section = sections.find((item) => item.key === sectionParam);

  if (!section) {
    return <Screen><BrandHeader eyebrow={appContent.more.eyebrow} /><PageSection><Text style={styles.detailTitle}>{appContent.more.notFound}</Text><Pressable onPress={() => router.replace('/more')} style={styles.backButton}><Ionicons name="chevron-back" size={18} color={colors.red} /><Text style={styles.backText}>{appContent.more.back}</Text></Pressable></PageSection></Screen>;
  }

  return (
    <Screen>
      <BrandHeader eyebrow={appContent.more.eyebrow} />
      <PageSection>
        <Pressable onPress={() => router.replace('/more')} style={styles.backButton}>
          <Ionicons name="chevron-back" size={18} color={colors.red} />
          <Text style={styles.backText}>{appContent.more.back}</Text>
        </Pressable>
        <Text style={styles.detailTitle}>{section.title}</Text>
        <Text style={styles.detailIntro}>{section.intro}</Text>
      </PageSection>
      <View style={styles.detailCard}>
        {section.media?.map((media) => <View key={media.id} style={styles.mediaCard}>
          <Image source={{ uri: media.url }} style={styles.mediaImage} resizeMode="contain" />
          <Text style={styles.mediaCaption}>{media.caption}</Text>
        </View>)}
        {section.sponsors?.map((sponsor) => <SponsorCard key={sponsor.id} sponsor={sponsor} />)}
        {section.paragraphs.map((paragraph) => <Text key={paragraph} style={styles.detailParagraph}>{paragraph}</Text>)}
        {section.highlight ? <View style={styles.highlight}><Text style={styles.highlightText}>{section.highlight}</Text></View> : null}
        {section.actions?.length ? <View style={styles.actionList}>
          {section.actions.map((action) => <Pressable key={action.id} onPress={() => void Linking.openURL(action.url).catch(() => undefined)} style={styles.actionButton}>
            <Ionicons name={(action.icon ?? 'open-outline') as keyof typeof Ionicons.glyphMap} size={18} color={colors.white} />
            <Text style={styles.actionText}>{action.label}</Text>
            <Ionicons name="chevron-forward" size={17} color={colors.white} />
          </Pressable>)}
        </View> : null}
      </View>
    </Screen>
  );
}

function SponsorCard({ sponsor }: { sponsor: MoreSponsor }) {
  return <View style={styles.sponsorCard}>
    <View style={styles.sponsorHeading}>
      <View style={styles.sponsorLogoBox}>
        {sponsor.logoUrl ? <Image source={{ uri: sponsor.logoUrl }} style={styles.sponsorLogo} resizeMode="contain" /> : <Ionicons name="ribbon-outline" size={28} color={colors.red} />}
      </View>
      <Text style={styles.sponsorName}>{sponsor.name}</Text>
    </View>
    <Text style={styles.sponsorDescription}>{sponsor.description}</Text>
    <View style={styles.benefitList}>
      {sponsor.benefits.map((benefit) => <Text key={benefit} style={styles.benefit}>• {benefit}</Text>)}
    </View>
    {sponsor.linkUrl ? <Pressable onPress={() => void Linking.openURL(sponsor.linkUrl as string).catch(() => undefined)} style={styles.sponsorLink}>
      <Ionicons name="open-outline" size={15} color={colors.red} />
      <Text style={styles.sponsorLinkText}>{sponsor.linkLabel ?? 'Más información'}</Text>
    </Pressable> : null}
  </View>;
}

const styles = StyleSheet.create({
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 3, alignSelf: 'flex-start', marginBottom: spacing.md },
  backText: { color: colors.red, fontFamily: fonts.bold, fontSize: 12 },
  detailTitle: { color: colors.navy, fontFamily: fonts.extraBold, fontSize: 26, lineHeight: 34 },
  detailIntro: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 22, marginTop: spacing.sm },
  detailCard: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: spacing.md, marginTop: spacing.lg },
  detailParagraph: { color: colors.ink, fontFamily: fonts.regular, lineHeight: 22, marginBottom: spacing.md },
  mediaCard: { backgroundColor: '#F7F9FC', borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', marginBottom: spacing.md },
  mediaImage: { width: '100%', height: 190, backgroundColor: colors.white },
  mediaCaption: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11, lineHeight: 16, padding: spacing.sm },
  sponsorCard: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, backgroundColor: '#FBFCFE' },
  sponsorHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sponsorLogoBox: { width: 86, height: 58, borderRadius: radius.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', padding: spacing.xs },
  sponsorLogo: { width: 74, height: 48 },
  sponsorName: { flex: 1, color: colors.navy, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  sponsorDescription: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 20, marginTop: spacing.sm },
  benefitList: { marginTop: spacing.sm, gap: 4 },
  benefit: { color: colors.ink, fontFamily: fonts.regular, fontSize: 12, lineHeight: 18 },
  sponsorLink: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: spacing.sm, alignSelf: 'flex-start' },
  sponsorLinkText: { color: colors.red, fontFamily: fonts.bold, fontSize: 11 },
  highlight: { backgroundColor: '#FFF8D9', borderRadius: radius.sm, borderLeftWidth: 4, borderLeftColor: colors.yellow, padding: spacing.sm },
  highlightText: { color: colors.navy, fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 18 },
  actionList: { gap: spacing.sm, marginTop: spacing.sm },
  actionButton: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.navy, borderRadius: radius.sm, paddingHorizontal: spacing.md },
  actionText: { flex: 1, color: colors.white, fontFamily: fonts.semiBold, fontSize: 12 },
});
