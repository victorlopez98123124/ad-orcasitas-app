import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';

import { config } from '@/config';
import { useAppContent } from '@/hooks/useAppContent';
import { colors, fonts, radius, spacing } from '@/theme';

export function BrandHeader({ eyebrow, right }: { eyebrow?: string; right?: ReactNode }) {
  const content = useAppContent();
  const logoUrl = content.brand.logoUrl || config.logoUrl;
  const eyebrowText = eyebrow ?? content.brand.title;
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => setLogoFailed(false), [logoUrl]);

  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <View style={styles.crest}><Image accessible accessibilityLabel={content.brand.title} onError={() => setLogoFailed(true)} source={logoFailed ? require('../../assets/splash.png') : { uri: logoUrl }} style={styles.logo} resizeMode="contain" /></View>
        <View>
            <Text style={styles.eyebrow}>{eyebrowText}</Text>
            <Text style={styles.title}>{content.brand.shortName}</Text>
        </View>
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginHorizontal: -spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, backgroundColor: colors.navy, borderBottomWidth: 3, borderBottomColor: colors.yellow },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minWidth: 0, flexShrink: 1 },
  right: { alignItems: 'flex-end', flexShrink: 1, minWidth: 0 },
  crest: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.yellow,
  },
  crestText: { color: colors.white, fontWeight: '900', fontSize: 17 },
  eyebrow: { color: colors.yellow, fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1.2 },
  title: { color: colors.white, fontFamily: fonts.extraBold, fontSize: 20, letterSpacing: 0.6 },
  logo: { width: 42, height: 42 },
});
