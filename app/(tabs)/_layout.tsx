import { Tabs } from 'expo-router';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts } from '@/theme';
import { useAppContent } from '@/hooks/useAppContent';

export default function TabsLayout() {
  const content = useAppContent();
  const router = useRouter();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.red,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.semiBold, fontSize: 11 },
        tabBarStyle: { height: 66, paddingTop: 6, paddingBottom: 8 },
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: content.navigation.competition, tabBarIcon: ({ color, size }) => <Ionicons name="trophy" size={size} color={String(color)} /> }} />
      <Tabs.Screen name="club" options={{ title: content.navigation.club, tabBarIcon: ({ color, size }) => <Ionicons name="shield" size={size} color={String(color)} /> }} />
      <Tabs.Screen name="competition" options={{ href: null }} />
      <Tabs.Screen name="contact" options={{ title: content.navigation.contact, tabBarIcon: ({ color, size }) => <Ionicons name="chatbubble-ellipses" size={size} color={String(color)} /> }} />
      <Tabs.Screen
        name="more"
        options={{ title: content.navigation.more, tabBarIcon: ({ color, size }) => <Ionicons name="menu" size={size} color={String(color)} /> }}
        listeners={() => ({
          tabPress: (event) => {
            event.preventDefault();
            router.replace('/more');
          },
        })}
      />
    </Tabs>
  );
}
