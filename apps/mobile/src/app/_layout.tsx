import { CormorantGaramond_700Bold } from '@expo-google-fonts/cormorant-garamond';
import { NotoSerifTamil_600SemiBold } from '@expo-google-fonts/noto-serif-tamil';
import { chooseDemoData, connectBackend } from '@parish/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { PaperProvider, useTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

import { AppearanceProvider, useAppearance } from '@/appearance';
import { LanguageProvider, useLanguageState } from '@/i18n';
import { navigationTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

// A demo build (EXPO_PUBLIC_DATA_SOURCE=demo) keeps everything on this phone, with sample logins for every role;
// otherwise the app uses the parish's backend, whose address and key come from .env.local (see README).
if (process.env.EXPO_PUBLIC_DATA_SOURCE === 'demo') {
  chooseDemoData();
} else {
  const backend = connectBackend({ url: process.env.EXPO_PUBLIC_SUPABASE_URL, publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, app: 'parishioner' });
  // On a phone the sign-in is kept fresh only while the app is open, as Supabase advises.
  AppState.addEventListener('change', (state) => (state === 'active' ? backend.auth.startAutoRefresh() : backend.auth.stopAutoRefresh()));
}

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppearanceProvider>
        <Themed>
          <LanguageProvider>
            <RootStack />
          </LanguageProvider>
        </Themed>
      </AppearanceProvider>
    </QueryClientProvider>
  );
}

/** The colour theme the person chose (Settings), in light or dark, for the Paper components and the navigation. */
function Themed({ children }: { children: ReactNode }) {
  const { theme } = useAppearance();
  return (
    <PaperProvider theme={theme}>
      <ThemeProvider value={navigationTheme(theme)}>{children}</ThemeProvider>
    </PaperProvider>
  );
}

function RootStack() {
  const { ready, chosen } = useLanguageState();
  const [fontsLoaded, fontError] = useFonts({ CormorantGaramond_700Bold, NotoSerifTamil_600SemiBold });
  const { t } = useTranslation();
  const dark = useTheme().dark;
  const pathname = usePathname();

  // A missing font falls back to the system face; it must not keep the splash screen up.
  const loaded = ready && (fontsLoaded || fontError !== null);
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <>
      <StatusBar style={dark || overPicture.includes(pathname) ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Protected guard={chosen}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="about" options={{ headerShown: false }} />
          <Stack.Screen name="give" options={{ headerShown: false }} />
          <Stack.Screen name="contact" options={{ title: t('more.contact') }} />
          <Stack.Screen name="groups/index" options={{ title: t('more.ministries') }} />
          <Stack.Screen name="groups/[id]" options={{ title: '' }} />
          <Stack.Screen name="messages" options={{ title: t('messages.title') }} />
          <Stack.Screen name="roster" options={{ title: t('more.roster') }} />
          <Stack.Screen name="sacraments/index" options={{ title: t('more.sacraments') }} />
          <Stack.Screen name="sacraments/[id]" options={{ title: '' }} />
          <Stack.Screen name="prayers/[id]" options={{ title: '' }} />
          <Stack.Screen name="office" options={{ headerShown: false }} />
          <Stack.Screen name="songs/[id]" options={{ title: '' }} />
          <Stack.Screen name="announcement/[id]" options={{ title: t('news.announcements') }} />
          <Stack.Screen name="event/[id]" options={{ title: t('news.events') }} />
          <Stack.Screen name="requests/intention" options={{ title: t('more.intention') }} />
          <Stack.Screen name="requests/certificate" options={{ title: t('more.certificate') }} />
          <Stack.Screen name="requests/index" options={{ title: t('more.myRequests') }} />
          <Stack.Screen name="settings" options={{ title: t('more.settings') }} />
          <Stack.Screen name="privacy" options={{ title: t('privacy.title') }} />
          <Stack.Screen name="news" options={{ title: t('more.news') }} />
          <Stack.Screen name="account/index" options={{ title: t('account.myFamily') }} />
          <Stack.Screen name="account/sign-in" options={{ title: t('account.signIn') }} />
          <Stack.Screen name="account/forgot-pin" options={{ title: t('account.forgotTitle') }} />
          <Stack.Screen name="account/start" options={{ title: t('account.myFamily') }} />
          <Stack.Screen name="account/register" options={{ title: t('account.registerTitle') }} />
          <Stack.Screen name="account/join" options={{ title: t('account.joinTitle') }} />
          <Stack.Screen name="account/add-member" options={{ title: t('account.addMember') }} />
          <Stack.Screen name="account/member/[id]" options={{ title: t('member.editTitle') }} />
          <Stack.Screen name="story" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={!chosen}>
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

/** Routes whose top edge is a picture or the coloured header, so the status bar text is white. */
const overPicture = ['/', '/welcome', '/about', '/give', '/pray', '/story'];
