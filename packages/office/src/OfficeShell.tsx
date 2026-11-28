import { parish, useOfficeSignOut, type OfficeUser } from '@parish/core';
import { router, Slot, usePathname, type Href } from 'expo-router';
import { createContext, useContext, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Appbar, Chip, Drawer, useTheme } from 'react-native-paper';

const nav: { label: string; icon: string; path: string }[] = [
  { label: 'Dashboard', icon: 'view-dashboard-outline', path: '' },
  { label: 'Mass timetable', icon: 'clock-outline', path: '/timetable' },
  { label: 'Announcements', icon: 'bullhorn-outline', path: '/announcements' },
  { label: 'Events', icon: 'calendar', path: '/events' },
  { label: 'Families', icon: 'home-group', path: '/families' },
  { label: 'Anbiyams', icon: 'home-city-outline', path: '/anbiyams' },
  { label: 'Parish council', icon: 'account-tie-outline', path: '/council' },
  { label: 'Groups and ministries', icon: 'account-group-outline', path: '/groups' },
  { label: 'Mass intentions', icon: 'candle', path: '/intentions' },
  { label: 'Certificates', icon: 'file-certificate-outline', path: '/certificates' },
  { label: 'Ministry rosters', icon: 'clipboard-text-clock-outline', path: '/rosters' },
  ...(parish.features.giving ? [{ label: 'Monthly offerings', icon: 'hand-heart-outline', path: '/subscriptions' }] : []),
  { label: 'Settings', icon: 'cog-outline', path: '/settings' },
];

/** Where the office pages live: '' in the office web app, '/office' inside the parishioner app. */
const BasePath = createContext('');

/** An office page's address, wherever the office pages are mounted. */
export function useOfficeHref() {
  const base = useContext(BasePath);
  return (path: string) => (base + path || '/') as Href;
}

interface Props {
  me: OfficeUser;
  basePath: string;
  /** Inside the parishioner app: a way back to it. */
  onExit?: () => void;
  /** Shown in the bar, e.g. that the data is a demo kept on this phone. */
  badge?: string;
  children?: ReactNode;
}

/** The parish office's frame: who is signed in, the list of office pages, and the page itself. */
export function OfficeShell({ me, basePath, onExit, badge }: Props) {
  const theme = useTheme();
  const pathname = usePathname();
  const signOut = useOfficeSignOut();
  const wide = useWindowDimensions().width >= 900;
  const href = (path: string) => (basePath + path || '/') as Href;
  const active = (path: string) => (path === '' ? pathname === (basePath || '/') : pathname.startsWith(basePath + path));
  const role = me.role === 'priest' ? 'Parish priest' : 'Office staff';

  return (
    <BasePath.Provider value={basePath}>
      <View style={[styles.page, { backgroundColor: theme.colors.background }]}>
        <Appbar.Header style={{ backgroundColor: theme.colors.primary }}>
          {onExit && <Appbar.BackAction color={theme.colors.onPrimary} accessibilityLabel="Back to the parish app" onPress={onExit} />}
          <Appbar.Content title={wide ? `${parish.name.en} · Parish office` : 'Parish office'} color={theme.colors.onPrimary} />
          {badge && wide && (
            <Chip compact icon="flask-outline" style={styles.chip}>
              {badge}
            </Chip>
          )}
          <Chip compact icon={me.role === 'priest' ? 'account-tie' : 'account'} style={styles.chip}>
            {wide ? `${me.name} · ${role}` : role}
          </Chip>
          <Appbar.Action icon="logout" color={theme.colors.onPrimary} accessibilityLabel="Sign out" onPress={() => signOut.mutate([])} />
        </Appbar.Header>
        <View style={[styles.body, !wide && styles.stacked]}>
          {wide ? (
            <View style={[styles.sidebar, { borderColor: theme.colors.outlineVariant }]}>
              {nav.map((item) => (
                <Drawer.Item key={item.label} label={item.label} icon={item.icon} active={active(item.path)} onPress={() => router.navigate(href(item.path))} />
              ))}
            </View>
          ) : (
            <ScrollView horizontal style={styles.topNav} contentContainerStyle={styles.topNavRow} showsHorizontalScrollIndicator={false}>
              {nav.map((item) => (
                <Chip key={item.label} icon={item.icon} selected={active(item.path)} onPress={() => router.navigate(href(item.path))}>
                  {item.label}
                </Chip>
              ))}
            </ScrollView>
          )}
          <View style={styles.content}>
            <Slot />
          </View>
        </View>
      </View>
    </BasePath.Provider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  chip: { marginRight: 8 },
  body: { flex: 1, flexDirection: 'row' },
  stacked: { flexDirection: 'column' },
  sidebar: { width: 290, paddingVertical: 12, borderRightWidth: StyleSheet.hairlineWidth },
  topNav: { flexGrow: 0 },
  topNavRow: { gap: 8, padding: 12 },
  content: { flex: 1 },
});
