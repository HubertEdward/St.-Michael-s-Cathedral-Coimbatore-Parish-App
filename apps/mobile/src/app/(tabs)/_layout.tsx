import { Tabs } from 'expo-router/js-tabs';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { TopActions } from '@/components/TopActions';
import { FloatingTabBar } from '@/components/design/FloatingTabBar';

/**
 * Five tabs for what people open most: home, Mass times, prayers, the songbook, and everything else.
 * The bell and profile buttons stay at the top of every tab.
 */
export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <View style={{ flex: 1 }}>
      <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false, animation: 'shift' }}>
        <Tabs.Screen name="index" options={{ title: t('tabs.home') }} />
        <Tabs.Screen name="timings" options={{ title: t('tabs.timings') }} />
        <Tabs.Screen name="pray" options={{ title: t('tabs.pray') }} />
        <Tabs.Screen name="songs" options={{ title: t('tabs.songs') }} />
        <Tabs.Screen name="more" options={{ title: t('tabs.more') }} />
      </Tabs>
      <TopActions />
    </View>
  );
}
