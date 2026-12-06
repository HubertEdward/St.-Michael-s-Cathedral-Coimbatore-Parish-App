import { churchPhotos, isEvening, parish, parishClock, useAnnouncements, useEvents, useOfficeAccount, useServices } from '@parish/core';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Candle } from '@/components/Candle';
import { Notice } from '@/components/Notice';
import { QueryState } from '@/components/QueryState';
import { ParallaxScreen } from '@/components/design/ParallaxScreen';
import { SectionTitle } from '@/components/design/SectionTitle';
import { FeatureCards } from '@/components/home/FeatureCards';
import { HomeTopBar } from '@/components/home/HomeTopBar';
import { OfficeHome } from '@/components/home/OfficeHome';
import { NextMassCard } from '@/components/home/NextMassCard';
import { QuickActions } from '@/components/home/QuickActions';
import { SupportBanner } from '@/components/home/SupportBanner';
import { StoryRow } from '@/components/stories/StoryRow';
import { useRefreshOnFocus } from '@/components/useRefreshOnFocus';
import { useNow } from '@/hooks';
import { useLocalized } from '@/i18n';

export default function Home() {
  const { t } = useTranslation();
  const text = useLocalized();
  const clock = parishClock(useNow());
  const services = useServices();
  const announcements = useAnnouncements();
  const events = useEvents();
  // The parish priest and the office staff see the office's work first; everyone else, their own shortcuts.
  const officeAccount = useOfficeAccount();
  useRefreshOnFocus(officeAccount.refetch);
  const office = officeAccount.data;
  // In the evening the lit-up church leads; by day, the photos in the profile's order.
  const photos = churchPhotos.map((p) => p.source);
  const images = isEvening(clock) && parish.images.night ? [parish.images.night.source, ...photos] : photos;

  return (
    <ParallaxScreen
      images={images}
      imagePosition="top"
      height={430}
      topBar={<HomeTopBar />}
      eyebrow={t('home.greeting')}
      title={text(parish.name)}
      subtitle={text(parish.place)}
      onRefresh={() => void Promise.all([services.refetch(), announcements.refetch(), events.refetch()])}
      floating={<QueryState query={services}>{(list) => <NextMassCard services={list} />}</QueryState>}>
      {office ? <OfficeHome me={office} services={services.data ?? []} /> : <QuickActions />}
      <SectionTitle title={t('home.stories')} action={t('common.seeAll')} onAction={() => router.push('/news')} />
      <StoryRow />
      {!office && (
        <>
          <FeatureCards clock={clock} />
          <Candle />
          {parish.features.giving && <SupportBanner />}
        </>
      )}
      <Notice text={t('common.preview')} />
    </ParallaxScreen>
  );
}
