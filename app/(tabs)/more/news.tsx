import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';

import { BrandHeader } from '@/components/BrandHeader';
import { PageSection, Screen } from '@/components/Screen';
import { useNews } from '@/hooks/useNews';
import { formatNewsDate } from '@/services/news';
import { colors, fonts, radius, spacing } from '@/theme';
import type { NewsItem } from '@/types/news';

export default function NewsIndexScreen() {
  const router = useRouter();
  const news = useNews();
  const items = [...news.items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return (
    <Screen>
      <BrandHeader eyebrow="NOTICIAS" />
      <PageSection>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver a Más" onPress={() => router.replace('/more')} style={styles.backButton}>
          <Ionicons name="chevron-back" size={18} color={colors.red} />
          <Text style={styles.backText}>Volver a Más</Text>
        </Pressable>
        <Text style={styles.title}>{news.title}</Text>
        <Text style={styles.intro}>{news.intro}</Text>
      </PageSection>
      <View style={styles.list}>
        {items.length === 0 ? <View style={styles.empty}><Ionicons name="newspaper-outline" size={28} color={colors.red} /><Text style={styles.emptyText}>{news.emptyText}</Text></View> : items.map((item) => (
          <NewsCard key={item.id} item={item} onPress={() => router.push({ pathname: '/more/news/[id]', params: { id: item.id } })} />
        ))}
      </View>
    </Screen>
  );
}

function NewsCard({ item, onPress }: { item: NewsItem; onPress: () => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [item.imageUrl]);

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Abrir noticia: ${item.title}`} onPress={onPress} style={styles.card}>
      {item.imageUrl && !imageFailed ? <Image onError={() => setImageFailed(true)} source={{ uri: item.imageUrl }} style={styles.image} resizeMode="cover" /> : <View style={[styles.image, styles.imageFallback]}><Ionicons name="newspaper-outline" size={30} color={colors.red} /></View>}
      <View style={styles.cardBody}>
        <Text style={styles.date}>{formatNewsDate(item.publishedAt)}</Text>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.summary} numberOfLines={3}>{item.summary}</Text>
        <View style={styles.readMore}><Text style={styles.readMoreText}>Leer noticia</Text><Ionicons name="arrow-forward" size={15} color={colors.red} /></View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 3, alignSelf: 'flex-start', marginBottom: spacing.md },
  backText: { color: colors.red, fontFamily: fonts.bold, fontSize: 12 },
  title: { color: colors.navy, fontFamily: fonts.extraBold, fontSize: 28, lineHeight: 36 },
  intro: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 22, marginTop: spacing.sm },
  list: { gap: spacing.md, marginTop: spacing.lg },
  empty: { alignItems: 'center', backgroundColor: colors.white, borderColor: colors.line, borderRadius: radius.md, borderWidth: 1, gap: spacing.sm, padding: spacing.xl },
  emptyText: { color: colors.muted, fontFamily: fonts.medium, textAlign: 'center' },
  card: { backgroundColor: colors.white, borderColor: colors.line, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden' },
  image: { backgroundColor: '#F7F9FC', height: 170, width: '100%' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: spacing.md },
  date: { color: colors.red, fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase' },
  cardTitle: { color: colors.navy, fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, marginTop: spacing.xs },
  summary: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 20, marginTop: spacing.xs },
  readMore: { alignItems: 'center', flexDirection: 'row', gap: 5, marginTop: spacing.sm },
  readMoreText: { color: colors.red, fontFamily: fonts.bold, fontSize: 12 },
});
