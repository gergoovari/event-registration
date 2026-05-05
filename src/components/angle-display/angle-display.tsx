import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  value: number;
  dominant?: boolean;
};

export function AngleRow({ label, value, dominant }: Props) {
  const theme = useTheme();

  const absVal = Math.abs(value);
  const color = dominant ? theme.accent : theme.text;

  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
        {label}
      </ThemedText>
      <View style={styles.valueRow}>
        <ThemedText style={[styles.bigNumber, { color, fontVariant: ['tabular-nums'] }]}>
          {absVal.toFixed(2)}
        </ThemedText>
        <ThemedText style={[styles.unit, { color: theme.textSecondary }]}>°</ThemedText>
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {value >= 0 ? 'tilted right / forward' : 'tilted left / back'}
      </ThemedText>
      {/* Simple bar indicator */}
      <View style={[styles.barTrack, { backgroundColor: theme.backgroundSelected }]}>
        <View
          style={[
            styles.barFill,
            {
              backgroundColor: color,
              width: `${Math.min((absVal / 90) * 100, 100)}%`,
            },
          ]}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  label: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  bigNumber: {
    fontSize: 64,
    fontWeight: '300',
    lineHeight: 72,
  },
  unit: {
    fontSize: 28,
    fontWeight: '300',
    paddingBottom: 8,
    marginLeft: 2,
  },
  barTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: Spacing.two,
  },
  barFill: {
    height: 4,
    borderRadius: 2,
  },
});
