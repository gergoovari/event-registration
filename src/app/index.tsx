import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BubbleLevel } from '@/components/bubble-level/bubble-level';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useLevelData } from '@/hooks/use-level-data';
import { useTheme } from '@/hooks/use-theme';

function fmt(deg: number) {
  return (deg >= 0 ? '+' : '') + deg.toFixed(1) + '°';
}

export default function LevelScreen() {
  const { pitch, roll, isFlat, isAvailable, calibrate, resetCalibration } = useLevelData();
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const wasFlat = useRef(false);

  // Haptic feedback when transitioning to flat
  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (isFlat && !wasFlat.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    wasFlat.current = isFlat;
  }, [isFlat]);

  const isLandscape = width > height;
  const bubbleSize = Math.min(width, height) * (isLandscape ? 0.55 : 0.7);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView
        style={[styles.safeArea, isLandscape && styles.safeAreaLandscape]}
        edges={['top', 'bottom']}>
        {/* Header */}
        <ThemedText type="subtitle" style={styles.title}>
          Level
        </ThemedText>

        {/* Bubble vial */}
        <ThemedView style={styles.vialContainer}>
          <BubbleLevel
            pitch={pitch}
            roll={roll}
            isFlat={isFlat}
            isAvailable={isAvailable}
            size={bubbleSize}
          />
        </ThemedView>

        {/* Readouts */}
        {isAvailable ? (
          <ThemedView type="backgroundElement" style={styles.readouts}>
            <ThemedView style={styles.readoutItem}>
              <ThemedText type="small" themeColor="textSecondary">
                PITCH
              </ThemedText>
              <ThemedText style={[styles.readoutValue, { color: theme.text }]}>
                {fmt(pitch)}
              </ThemedText>
            </ThemedView>
            <ThemedView style={[styles.readoutDivider, { backgroundColor: theme.vialBorder }]} />
            <ThemedView style={styles.readoutItem}>
              <ThemedText type="small" themeColor="textSecondary">
                ROLL
              </ThemedText>
              <ThemedText style={[styles.readoutValue, { color: theme.text }]}>
                {fmt(roll)}
              </ThemedText>
            </ThemedView>
          </ThemedView>
        ) : (
          <ThemedView type="backgroundElement" style={styles.readouts}>
            <ThemedText themeColor="textSecondary">Accelerometer not available</ThemedText>
          </ThemedView>
        )}

        {/* Status */}
        {isAvailable && (
          <ThemedText
            style={[styles.statusText, { color: isFlat ? theme.levelFlat : theme.textSecondary }]}>
            {isFlat ? '● LEVEL' : '○ Not level'}
          </ThemedText>
        )}

        {/* Calibration buttons */}
        <ThemedView style={styles.buttons}>
          <Pressable
            onPress={calibrate}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.6 : 1 },
            ]}>
            <ThemedText type="small">Calibrate here</ThemedText>
          </Pressable>
          <Pressable
            onPress={resetCalibration}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.6 : 1 },
            ]}>
            <ThemedText type="small" themeColor="textSecondary">
              Reset
            </ThemedText>
          </Pressable>
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.two,
    gap: Spacing.three,
  },
  safeAreaLandscape: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  title: {
    alignSelf: 'flex-start',
    paddingTop: Spacing.two,
  },
  vialContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readouts: {
    flexDirection: 'row',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.four,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  readoutItem: {
    alignItems: 'center',
    gap: Spacing.half,
    flex: 1,
  },
  readoutDivider: {
    width: 1,
    height: 32,
  },
  readoutValue: {
    fontSize: 28,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  button: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
});
