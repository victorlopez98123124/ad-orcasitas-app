import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';

import { BrandHeader } from '@/components/BrandHeader';
import { PageSection, Screen } from '@/components/Screen';
import { type MoreMedia, type MoreSponsor } from '@/data/more';
import { useMoreContent } from '@/hooks/useMoreContent';
import { useAppContent } from '@/hooks/useAppContent';
import { openExternalUrl } from '@/services/links';
import { colors, fonts, radius, spacing } from '@/theme';

export default function MoreDetailScreen() {
  const router = useRouter();
  const { section: sectionParam } = useLocalSearchParams<{ section?: string }>();
  const { sections } = useMoreContent();
  const appContent = useAppContent();
  const defaultLinkLabel = appContent.more.defaultLinkLabel;
  const section = sections.find((item) => item.key === sectionParam);

  if (!section) {
    return <Screen><BrandHeader eyebrow={appContent.more.eyebrow} /><PageSection><Text style={styles.detailTitle}>{appContent.more.notFound}</Text><Pressable accessibilityRole="button" accessibilityLabel={appContent.more.back} onPress={() => router.replace('/more')} style={styles.backButton}><Ionicons name="chevron-back" size={18} color={colors.red} /><Text style={styles.backText}>{appContent.more.back}</Text></Pressable></PageSection></Screen>;
  }

  return (
    <Screen>
      <BrandHeader eyebrow={appContent.more.eyebrow} />
      <PageSection>
        <Pressable accessibilityRole="button" accessibilityLabel={appContent.more.back} onPress={() => router.replace('/more')} style={styles.backButton}>
          <Ionicons name="chevron-back" size={18} color={colors.red} />
          <Text style={styles.backText}>{appContent.more.back}</Text>
        </Pressable>
        <Text style={styles.detailTitle}>{section.title}</Text>
        <Text style={styles.detailIntro}>{section.intro}</Text>
      </PageSection>
      <View style={styles.detailCard}>
        {section.media?.map((media) => <MediaCard key={media.id} media={media} />)}
        {section.sponsors?.map((sponsor) => <SponsorCard key={sponsor.id} sponsor={sponsor} defaultLinkLabel={defaultLinkLabel} />)}
        {section.paragraphs.map((paragraph, index) => <Text key={`${section.key}-paragraph-${index}`} style={styles.detailParagraph}>{paragraph}</Text>)}
        {section.highlight ? <View style={styles.highlight}><Text style={styles.highlightText}>{section.highlight}</Text></View> : null}
        {section.actions?.length ? <View style={styles.actionList}>
          {section.actions.map((action) => <Pressable accessibilityRole="button" accessibilityLabel={action.label} key={action.id} onPress={() => void openExternalUrl(action.url)} style={styles.actionButton}>
            <Ionicons name={safeIcon(action.icon ?? 'open-outline')} size={18} color={colors.white} />
            <Text style={styles.actionText}>{action.label}</Text>
            <Ionicons name="chevron-forward" size={17} color={colors.white} />
          </Pressable>)}
        </View> : null}
      </View>
    </Screen>
  );
}

function SponsorCard({ sponsor, defaultLinkLabel }: { sponsor: MoreSponsor; defaultLinkLabel: string }) {
  const [logoFailed, setLogoFailed] = useState(false);
  useEffect(() => setLogoFailed(false), [sponsor.logoUrl]);

  return <View style={styles.sponsorCard}>
    <View style={styles.sponsorHeading}>
      <View style={styles.sponsorLogoBox}>
        {sponsor.logoUrl && !logoFailed ? <Image onError={() => setLogoFailed(true)} source={{ uri: sponsor.logoUrl }} style={styles.sponsorLogo} resizeMode="contain" /> : <Ionicons name="ribbon-outline" size={28} color={colors.red} />}
      </View>
      <Text style={styles.sponsorName}>{sponsor.name}</Text>
    </View>
    <Text style={styles.sponsorDescription}>{sponsor.description}</Text>
    <View style={styles.benefitList}>
      {sponsor.benefits.map((benefit, index) => <Text key={`${sponsor.id}-benefit-${index}`} style={styles.benefit}>• {benefit}</Text>)}
    </View>
    {sponsor.linkUrl ? <Pressable accessibilityRole="button" accessibilityLabel={sponsor.linkLabel ?? defaultLinkLabel} onPress={() => void openExternalUrl(sponsor.linkUrl as string)} style={styles.sponsorLink}>
      <Ionicons name="open-outline" size={15} color={colors.red} />
      <Text style={styles.sponsorLinkText}>{sponsor.linkLabel ?? defaultLinkLabel}</Text>
    </Pressable> : null}
  </View>;
}

function MediaCard({ media }: { media: MoreMedia }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [media.url]);

  return <View style={styles.mediaCard}>
    {failed ? <View style={[styles.mediaImage, styles.mediaFallback]}><Ionicons name="image-outline" size={32} color={colors.muted} /></View> : <Image onError={() => setFailed(true)} source={{ uri: media.url }} style={styles.mediaImage} resizeMode="contain" />}
    <Text style={styles.mediaCaption}>{media.caption}</Text>
  </View>;
}

function safeIcon(value: string): keyof typeof Ionicons.glyphMap {
  return value in Ionicons.glyphMap ? value as keyof typeof Ionicons.glyphMap : 'open-outline';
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
  mediaFallback: { alignItems: 'center', justifyContent: 'center' },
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
