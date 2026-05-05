import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AngleRow } from '@/components/angle-display/angle-display';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useLevelData } from '@/hooks/use-level-data';
import { useTheme } from '@/hooks/use-theme';

export default function AngleScreen() {
  const { pitch, roll, isAvailable } = useLevelData();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const pitchDominant = Math.abs(pitch) >= Math.abs(roll);

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + Spacing.three,
          paddingBottom: insets.bottom + BottomTabInset + Spacing.three,
        },
      ]}>
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle" style={styles.title}>
          Angle
        </ThemedText>

        {isAvailable ? (
          <>
            <AngleRow label="Pitch" value={pitch} dominant={pitchDominant} />
            <AngleRow label="Roll" value={roll} dominant={!pitchDominant} />

            <ThemedView type="backgroundElement" style={styles.infoCard}>
              <ThemedText type="small" themeColor="textSecondary">
                Dominant axis is highlighted. Pitch = forward/back tilt, Roll = left/right tilt.
              </ThemedText>
            </ThemedView>
          </>
        ) : (
          <ThemedView type="backgroundElement" style={styles.infoCard}>
            <ThemedText themeColor="textSecondary">Accelerometer not available on this platform.</ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  title: {
    paddingTop: Spacing.two,
  },
  infoCard: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
});
