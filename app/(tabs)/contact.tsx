import { Ionicons } from '@expo/vector-icons';
import { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { PageSection, Screen } from '@/components/Screen';
import { useClubContent } from '@/hooks/useClubContent';
import { useAppContent } from '@/hooks/useAppContent';
import { mapsSearchUrl, openExternalUrl } from '@/services/links';
import { colors, fonts, radius, spacing } from '@/theme';

type ContactIcon = keyof typeof Ionicons.glyphMap;

export default function ContactScreen() {
  const content = useClubContent();
  const appContent = useAppContent();
  const open = useCallback(async (url: string) => {
    if (!(await openExternalUrl(url))) {
      Alert.alert(appContent.contact.openErrorTitle, appContent.contact.openErrorCopy);
    }
  }, [appContent.contact.openErrorCopy, appContent.contact.openErrorTitle]);

  return (
    <Screen>
      <BrandHeader eyebrow={appContent.contact.eyebrow} />
      <PageSection>
        <Text style={styles.title}>{appContent.contact.title}</Text>
        <Text style={styles.copy}>{appContent.contact.copy}</Text>
      </PageSection>
      <View style={styles.card}>
        <ContactRow icon="call" label={appContent.contact.phone} value={content.phone || appContent.contact.unavailable} onPress={() => open(content.phone ? `tel:${content.phone}` : content.website)} />
        <ContactRow icon="mail" label={appContent.contact.email} value={content.email} onPress={() => open(`mailto:${content.email}`)} />
        <ContactRow icon="location" label={appContent.contact.address} value={content.address} onPress={() => open(mapsSearchUrl(content.mapQuery))} />
        <ContactRow icon="globe-outline" label={appContent.contact.website} value={appContent.contact.websiteValue} onPress={() => open(content.website)} last />
      </View>
      <PageSection>
        <Text style={styles.sectionTitle}>{appContent.contact.socialTitle}</Text>
        <View style={styles.socials}>
          <SocialButton icon="logo-instagram" label={appContent.contact.socialInstagram} onPress={() => open(content.social.instagram)} />
          <SocialButton icon="logo-facebook" label={appContent.contact.socialFacebook} onPress={() => open(content.social.facebook)} />
          <SocialButton icon="logo-youtube" label={appContent.contact.socialYoutube} onPress={() => open(content.social.youtube)} />
        </View>
      </PageSection>
    </Screen>
  );
}

function ContactRow({ icon, label, value, onPress, last }: { icon: ContactIcon; label: string; value: string; onPress: () => void; last?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} onPress={onPress} style={[styles.row, last && styles.lastRow]}><View style={styles.iconBox}><Ionicons name={icon} size={19} color={colors.red} /></View><View style={styles.rowContent}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View><Ionicons name="chevron-forward" size={19} color={colors.red} /></Pressable>;
}

function SocialButton({ icon, label, onPress }: { icon: ContactIcon; label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.socialButton}><Ionicons name={icon} size={22} color={colors.red} /><Text style={styles.socialText}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  title: { color: colors.navy, fontFamily: fonts.extraBold, fontSize: 28, lineHeight: 36 },
  copy: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 22, marginTop: spacing.sm },
  card: { backgroundColor: colors.white, borderRadius: radius.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.line },
  row: { minHeight: 76, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.line, gap: spacing.sm },
  lastRow: { borderBottomWidth: 0 },
  iconBox: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FCEEEB', alignItems: 'center', justifyContent: 'center' },
  rowContent: { flex: 1 },
  label: { color: colors.muted, fontFamily: fonts.bold, fontSize: 11, textTransform: 'uppercase' },
  value: { color: colors.ink, fontFamily: fonts.semiBold, marginTop: 4 },
  sectionTitle: { color: colors.navy, fontFamily: fonts.bold, fontSize: 20, marginBottom: spacing.sm },
  socials: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  socialButton: { minWidth: 104, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  socialText: { color: colors.red, fontFamily: fonts.bold, fontSize: 12 },
});
