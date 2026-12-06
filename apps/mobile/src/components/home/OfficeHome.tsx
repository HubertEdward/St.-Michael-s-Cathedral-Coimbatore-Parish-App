import {
  addDays,
  formatDate,
  formatTime,
  parishClock,
  upcomingServices,
  useCertificateRequests,
  useFamilies,
  useIntentions,
  type OfficeUser,
  type Service,
} from '@parish/core';
import { PrintIntentions } from '@parish/office';
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text, useTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

import { Eyebrow } from '@/components/design/Eyebrow';
import { Panel } from '@/components/design/Panel';
import { SectionTitle } from '@/components/design/SectionTitle';
import { Tap } from '@/components/design/Tap';
import { TileGrid, tileColors, type TileAction } from '@/components/home/QuickActions';
import { useRefreshOnFocus } from '@/components/useRefreshOnFocus';
import { useLanguage } from '@/i18n';

/**
 * The top of Home for the parish priest and the office staff, in place of the parishioners' shortcuts:
 * what is waiting for them, the intentions to read at the next Mass, and the office pages they use most.
 */
export function OfficeHome({ me, services }: { me: OfficeUser; services: Service[] }) {
  const { t } = useTranslation();
  const families = useFamilies();
  const intentions = useIntentions();
  const certificates = useCertificateRequests();
  useRefreshOnFocus(families.refetch);
  useRefreshOnFocus(intentions.refetch);
  useRefreshOnFocus(certificates.refetch);

  const memberRequests = (families.data ?? []).reduce(
    (sum, f) => sum + (f.status === 'pending' ? 1 : f.members.filter((m) => m.status === 'pending').length),
    0,
  );
  const withoutAnbiyam = (families.data ?? []).filter((f) => f.status === 'approved' && !f.anbiyamId).length;
  const newIntentions = (intentions.data ?? []).filter((i) => i.status === 'submitted').length;
  const newCertificates = (certificates.data ?? []).filter((c) => c.status === 'submitted').length;

  const shortcuts: TileAction[] = [
    { label: t('officeHome.announcements'), icon: 'bullhorn-variant', colors: tileColors.green, href: '/office/announcements' },
    { label: t('officeHome.events'), icon: 'calendar-star', colors: tileColors.blue, href: '/office/events' },
    { label: t('officeHome.timetable'), icon: 'clock-edit-outline', colors: tileColors.crimson, href: '/office/timetable' },
    { label: t('officeHome.intentions'), icon: 'candle', colors: tileColors.gold, href: '/office/intentions' },
    { label: t('officeHome.families'), icon: 'home-group', colors: tileColors.blue, href: '/office/families' },
    { label: t('officeHome.anbiyams'), icon: 'home-city-outline', colors: tileColors.green, href: '/office/anbiyams' },
    { label: t('officeHome.groups'), icon: 'account-group', colors: tileColors.crimson, href: '/office/groups' },
    { label: t('officeHome.rosters'), icon: 'clipboard-text-clock', colors: tileColors.gold, href: '/office/rosters' },
  ];

  return (
    <>
      <View style={styles.heading}>
        <View style={styles.flex}>
          <Eyebrow>{me.role === 'priest' ? t('officeHome.priest') : t('officeHome.staff')}</Eyebrow>
          <Text variant="titleMedium" numberOfLines={2}>
            {me.name}
          </Text>
        </View>
        <Button mode="contained-tonal" icon="office-building-cog" onPress={() => router.push('/office')}>
          {t('officeHome.open')}
        </Button>
      </View>
      <View style={styles.counts}>
        <Count value={memberRequests} label={t('officeHome.memberRequests')} icon="account-clock" href="/office/families" />
        <Count value={newIntentions} label={t('officeHome.newIntentions')} icon="candle" href="/office/intentions" />
        <Count value={newCertificates} label={t('officeHome.newCertificates')} icon="file-certificate" href="/office/certificates" />
        <Count value={withoutAnbiyam} label={t('officeHome.withoutAnbiyam')} icon="home-alert" href="/office/anbiyams" />
      </View>
      <NextMassIntentions services={services} />
      <SectionTitle title={t('officeHome.shortcuts')} />
      <TileGrid actions={shortcuts} />
    </>
  );
}

/** One number waiting for the office; it stands out while there is something to do. */
function Count({ value, label, icon, href }: { value: number; label: string; icon: string; href: Href }) {
  const theme = useTheme();
  const waiting = value > 0;
  return (
    <Tap
      onPress={() => router.push(href)}
      accessibilityLabel={`${value} ${label}`}
      style={[
        styles.count,
        waiting
          ? { backgroundColor: theme.colors.primaryContainer, borderColor: theme.colors.primaryContainer }
          : { backgroundColor: theme.dark ? theme.colors.elevation.level2 : '#FFFFFF', borderColor: theme.colors.outlineVariant },
      ]}>
      <View style={styles.countTop}>
        <Text variant="headlineMedium" style={{ color: waiting ? theme.colors.onPrimaryContainer : theme.colors.onSurfaceVariant, fontWeight: '700' }}>
          {value}
        </Text>
        <Icon source={icon} size={22} color={waiting ? theme.colors.onPrimaryContainer : theme.colors.onSurfaceVariant} />
      </View>
      <Text variant="labelLarge" numberOfLines={2} style={{ color: waiting ? theme.colors.onPrimaryContainer : theme.colors.onSurface }}>
        {label}
      </Text>
    </Tap>
  );
}

/** The approved intentions for the next Mass, as the priest reads them out, and printed for the altar. */
function NextMassIntentions({ services }: { services: Service[] }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const language = useLanguage();
  const intentions = useIntentions();
  const [next] = upcomingServices(services, parishClock(new Date()), { limit: 1 });
  if (!next) return null;
  const today = parishClock(new Date()).date;
  const toRead = (intentions.data ?? []).filter((i) => i.massDate === next.date && i.serviceId === next.service.id && i.status === 'approved');
  const day = next.date === today ? t('officeHome.today') : next.date === addDays(today, 1) ? t('officeHome.tomorrow') : formatDate(next.date, language);
  const when = `${day} · ${formatTime(next.service.time, language)}`;

  return (
    <View style={styles.intentionsBlock}>
      <Panel onPress={() => router.push('/office/intentions')} accessibilityLabel={t('officeHome.intentionsAt', { when })} style={styles.intentions}>
        <View style={styles.intentionsHead}>
          <Icon source="candle" size={20} color={theme.colors.primary} />
          <Text variant="titleMedium" style={styles.flex}>
            {t('officeHome.intentionsAt', { when })}
          </Text>
          <Icon source="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
        </View>
        {toRead.length === 0 ? (
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('officeHome.noIntentions')}
          </Text>
        ) : (
          toRead.map((i) => (
            <Text key={i.id} variant="bodyMedium">
              {`• ${t(`intention.types.${i.type}`)}: ${i.names}`}
            </Text>
          ))
        )}
      </Panel>
      {/* Beside the card, not in it: a button inside a button would take each other's taps. */}
      <PrintIntentions mode="contained-tonal" label={t('officeHome.print')} masses={toRead.length > 0 ? [{ date: next.date, service: next.service, intentions: toRead }] : []} />
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  counts: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  count: { flexBasis: '47%', flexGrow: 1, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 12, gap: 4 },
  countTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  intentionsBlock: { gap: 8 },
  intentions: { gap: 6 },
  intentionsHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
