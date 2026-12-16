import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { ErrorBoundaryProps } from 'expo-router';

import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins';
import { AppContentProvider } from '@/hooks/useAppContent';
import { colors, fonts, radius, spacing } from '@/theme';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': Poppins_400Regular,
    'Poppins-Medium': Poppins_500Medium,
    'Poppins-SemiBold': Poppins_600SemiBold,
    'Poppins-Bold': Poppins_700Bold,
    'Poppins-ExtraBold': Poppins_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded) void SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <AppContentProvider>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </SafeAreaProvider>
    </AppContentProvider>
  );
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaProvider>
      <View style={errorStyles.container}>
        <Text style={errorStyles.title}>No se pudo cargar la app</Text>
        <Text style={errorStyles.copy}>Ha ocurrido un error inesperado. Puedes volver a intentarlo.</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Reintentar" onPress={retry} style={errorStyles.button}>
          <Text style={errorStyles.buttonText}>Reintentar</Text>
        </Pressable>
      </View>
    </SafeAreaProvider>
  );
}

const errorStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  title: { color: colors.navy, fontFamily: fonts.extraBold, fontSize: 24, textAlign: 'center' },
  copy: { color: colors.muted, fontFamily: fonts.regular, lineHeight: 21, marginTop: spacing.sm, textAlign: 'center' },
  button: { backgroundColor: colors.red, borderRadius: radius.sm, marginTop: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  buttonText: { color: colors.white, fontFamily: fonts.bold },
});
