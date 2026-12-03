import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { tapFeedback } from './Tap';
import { gold, maxTextScale, useBrandGradient } from './tokens';

/** Icons per tab route: [outline, filled]. */
const icons: Record<string, [string, string]> = {
  index: ['home-variant-outline', 'home-variant'],
  timings: ['clock-outline', 'clock'],
  pray: ['hands-pray', 'hands-pray'],
  songs: ['music-note-outline', 'music-note'],
  more: ['view-grid-outline', 'view-grid'],
};

/** The tab in the middle, drawn as a raised round button. */
const CENTER = 'pray';

/** Height the floating bar takes above the safe area; scroll views leave this much room at the bottom. */
export const TAB_BAR_SPACE = 104;

/** Every tab is the same column: a slot for the icon (and the highlight behind it), then one line of label. */
const ICON_SLOT = 32;
const LABEL_LINE = 18;

/**
 * A floating, rounded tab bar. The chosen tab's icon fills, bounces and sits on a soft highlight, with its
 * label on the same line as every other label; the Pray tab rises from the middle as a round button.
 */
export function FloatingTabBar({ state, descriptors, navigation, insets }: BottomTabBarProps) {
  const theme = useTheme();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.dark ? theme.colors.elevation.level3 : 'rgba(255,255,255,0.97)',
            borderColor: theme.colors.outlineVariant,
            shadowColor: theme.dark ? '#000000' : '#3D0710',
          },
        ]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const label = typeof options.title === 'string' ? options.title : route.name;
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            void tapFeedback();
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };
          return route.name === CENTER ? (
            <CenterTab key={route.key} label={label} focused={focused} onPress={onPress} />
          ) : (
            <TabItem key={route.key} name={route.name} label={label} focused={focused} onPress={onPress} />
          );
        })}
      </View>
    </View>
  );
}

function Label({ text, color, bold }: { text: string; color: string; bold: boolean }) {
  return (
    <Text
      numberOfLines={1}
      maxFontSizeMultiplier={maxTextScale.label}
      style={[styles.label, { color, fontWeight: bold ? '700' : '500' }]}>
      {text}
    </Text>
  );
}

function TabItem({ name, label, focused, onPress }: { name: string; label: string; focused: boolean; onPress: () => void }) {
  const theme = useTheme();
  const bounce = useSharedValue(1);
  const shown = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    shown.set(withTiming(focused ? 1 : 0, { duration: 180 }));
    if (focused) bounce.set(withSequence(withTiming(0.9, { duration: 80 }), withSpring(1, { damping: 16, stiffness: 220 })));
  }, [focused, bounce, shown]);
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: bounce.get() }] }));
  const highlight = useAnimatedStyle(() => ({ opacity: shown.get(), transform: [{ scaleX: interpolate(shown.get(), [0, 1], [0.5, 1]) }] }));
  const [outline, filled] = icons[name] ?? ['circle-outline', 'circle'];
  const color = focused ? theme.colors.onPrimaryContainer : theme.colors.onSurfaceVariant;
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label} style={styles.item}>
      <View style={styles.iconSlot}>
        <Animated.View style={[styles.highlight, { backgroundColor: theme.colors.primaryContainer }, highlight]} />
        <Animated.View style={iconStyle}>
          <Icon source={focused ? filled : outline} size={24} color={color} />
        </Animated.View>
      </View>
      <Label text={label} color={focused ? theme.colors.onSurface : theme.colors.onSurfaceVariant} bold={focused} />
    </Pressable>
  );
}

function CenterTab({ label, focused, onPress }: { label: string; focused: boolean; onPress: () => void }) {
  const theme = useTheme();
  const brand = useBrandGradient();
  const glow = useSharedValue(0);
  useEffect(() => {
    glow.set(withRepeat(withTiming(1, { duration: 1800 }), -1, true));
  }, [glow]);
  const halo = useAnimatedStyle(() => ({
    opacity: interpolate(glow.get(), [0, 1], [0.2, 0.5]),
    transform: [{ scale: interpolate(glow.get(), [0, 1], [1, 1.16]) }],
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label} style={styles.item}>
      {/* The button rises out of the icon slot, so the label below lines up with the others. */}
      <View style={styles.iconSlot}>
        <View style={styles.centerLift}>
          <Animated.View style={[styles.halo, halo]} />
          <View style={[styles.centerButton, { borderColor: theme.dark ? gold : '#FFFFFF' }]}>
            <LinearGradient colors={brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            <Icon source="hands-pray" size={28} color={gold} />
          </View>
        </View>
      </View>
      <Label text={label} color={focused ? theme.colors.onSurface : theme.colors.onSurfaceVariant} bold />
    </Pressable>
  );
}

const CENTER_SIZE = 58;

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 12, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 560,
    height: 70,
    borderRadius: 35,
    paddingHorizontal: 4,
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(18px)' } : null),
  },
  item: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 3 },
  iconSlot: { width: 60, height: ICON_SLOT, alignItems: 'center', justifyContent: 'center' },
  highlight: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderRadius: ICON_SLOT / 2 },
  label: {
    fontSize: 12,
    lineHeight: LABEL_LINE,
    height: LABEL_LINE,
    textAlign: 'center',
    alignSelf: 'stretch',
    paddingHorizontal: 2,
    // Android adds space above and below the letters by default, which pushes short labels off centre.
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  centerLift: {
    position: 'absolute',
    bottom: -2,
    width: CENTER_SIZE + 6,
    height: CENTER_SIZE + 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: { position: 'absolute', width: CENTER_SIZE + 6, height: CENTER_SIZE + 6, borderRadius: (CENTER_SIZE + 6) / 2, backgroundColor: gold },
  centerButton: {
    width: CENTER_SIZE,
    height: CENTER_SIZE,
    borderRadius: CENTER_SIZE / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
});
