import { connectBackend, darkTheme, lightTheme, useOfficeAccount } from '@parish/core';
import { OfficeShell, OfficeSignIn } from '@parish/office';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useColorScheme, View } from 'react-native';
import { PaperProvider, useTheme } from 'react-native-paper';

// The backend's address and publishable key come from .env.local (see README, "Backend").
connectBackend({ url: process.env.EXPO_PUBLIC_SUPABASE_URL, publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, app: 'office' });

const queryClient = new QueryClient();

export default function RootLayout() {
  const theme = useColorScheme() === 'dark' ? darkTheme : lightTheme;
  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={theme}>
        <Office />
      </PaperProvider>
    </QueryClientProvider>
  );
}

/** The office team signs in first; then the office pages, at the site's root. */
function Office() {
  const theme = useTheme();
  const account = useOfficeAccount();
  if (account.isPending) return <View style={{ flex: 1, backgroundColor: theme.colors.background }} />;
  if (!account.data) return <OfficeSignIn />;
  return <OfficeShell me={account.data} basePath="" />;
}
