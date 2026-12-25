import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';

import { BrandHeader } from '@/components/BrandHeader';
import { PageSection, Screen } from '@/components/Screen';
import { useNews } from '@/hooks/useNews';
import { formatNewsDate } from '@/services/news';
import { openExternalUrl } from '@/services/links';
import { colors, fonts, radius, spacing } from '@/theme';

export default function NewsDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { items } = useNews();
  const item = items.find((candidate) => candidate.id === id);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [item?.imageUrl]);

  return (
    <Screen>
      <BrandHeader eyebrow="NOTICIAS" />
      <PageSection>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver a Noticias" onPress={() => router.replace('/more/news')} style={styles.backButton}>
          <Ionicons name="chevron-back" size={18} color={colors.red} />
          <Text style={styles.backText}>Volver a Noticias</Text>
        </Pressable>
        {!item ? <View style={styles.empty}><Ionicons name="newspaper-outline" size={28} color={colors.red} /><Text style={styles.emptyTitle}>Noticia no encontrada</Text></View> : (
          <View style={styles.card}>
            {item.imageUrl && !imageFailed ? <Image onError={() => setImageFailed(true)} source={{ uri: item.imageUrl }} style={styles.image} resizeMode="cover" /> : null}
            <Text style={styles.date}>{formatNewsDate(item.publishedAt)}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.summary}>{item.summary}</Text>
            {item.body.map((paragraph, index) => <Text key={`${item.id}-paragraph-${index}`} style={styles.paragraph}>{paragraph}</Text>)}
            {item.linkUrl ? <Pressable accessibilityRole="button" accessibilityLabel={item.linkLabel ?? 'Más información'} onPress={() => void openExternalUrl(item.linkUrl as string)} style={styles.linkButton}>
              <Ionicons name="open-outline" size={17} color={colors.white} />
              <Text style={styles.linkText}>{item.linkLabel ?? 'Más información'}</Text>
            </Pressable> : null}
          </View>
        )}
      </PageSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 3, alignSelf: 'flex-start', marginBottom: spacing.md },
  backText: { color: colors.red, fontFamily: fonts.bold, fontSize: 12 },
  card: { backgroundColor: colors.white, borderColor: colors.line, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden', padding: spacing.md },
  image: { height: 210, marginHorizontal: -spacing.md, marginTop: -spacing.md, marginBottom: spacing.md, width: 'auto' },
  date: { color: colors.red, fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase' },
  title: { color: colors.navy, fontFamily: fonts.extraBold, fontSize: 27, lineHeight: 34, marginTop: spacing.xs },
  summary: { color: colors.muted, fontFamily: fonts.semiBold, lineHeight: 21, marginTop: spacing.md },
  paragraph: { color: colors.ink, fontFamily: fonts.regular, lineHeight: 22, marginTop: spacing.md },
  linkButton: { alignItems: 'center', backgroundColor: colors.navy, borderRadius: radius.sm, flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, minHeight: 46, paddingHorizontal: spacing.md },
  linkText: { color: colors.white, flex: 1, fontFamily: fonts.semiBold, fontSize: 12 },
  empty: { alignItems: 'center', backgroundColor: colors.white, borderColor: colors.line, borderRadius: radius.md, borderWidth: 1, gap: spacing.sm, padding: spacing.xl },
  emptyTitle: { color: colors.navy, fontFamily: fonts.bold },
});
