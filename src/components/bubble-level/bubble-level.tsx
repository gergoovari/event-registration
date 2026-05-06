import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  pitch: number;
  roll: number;
  isFlat: boolean;
  isAvailable: boolean;
  size?: number;
};

const SPRING_CONFIG = { damping: 18, stiffness: 180, mass: 0.6 };
const MAX_ANGLE_DEG = 30;

export function BubbleLevel({ pitch, roll, isFlat, isAvailable, size = 280 }: Props) {
  const theme = useTheme();

  const vialRadius = size / 2;
  const bubbleSize = size * 0.22;
  const maxOffset = vialRadius - bubbleSize / 2 - 6;

  // Clamp and scale offset: full range at MAX_ANGLE_DEG maps to maxOffset px
  const rawX = (-roll / MAX_ANGLE_DEG) * maxOffset;
  const rawY = (-pitch / MAX_ANGLE_DEG) * maxOffset;
  const dist = Math.sqrt(rawX * rawX + rawY * rawY);
  const clampedX = dist > maxOffset ? (rawX / dist) * maxOffset : rawX;
  const clampedY = dist > maxOffset ? (rawY / dist) * maxOffset : rawY;

  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: withSpring(isAvailable ? clampedX : 0, SPRING_CONFIG) },
      { translateY: withSpring(isAvailable ? clampedY : 0, SPRING_CONFIG) },
    ],
  }));

  const bubbleColor = isAvailable ? (isFlat ? theme.levelFlat : theme.levelOff) : theme.vialBorder;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Outer vial ring */}
      <View
        style={[
          styles.vial,
          {
            width: size,
            height: size,
            borderRadius: vialRadius,
            borderColor: isFlat && isAvailable ? theme.levelFlat : theme.vialBorder,
            backgroundColor: theme.backgroundElement,
          },
        ]}
      />

      {/* Crosshair */}
      <View style={[styles.crosshairH, { width: size * 0.6, borderColor: theme.vialBorder }]} />
      <View style={[styles.crosshairV, { height: size * 0.6, borderColor: theme.vialBorder }]} />

      {/* Center dot */}
      <View style={[styles.centerDot, { borderColor: theme.vialBorder }]} />

      {/* Bubble */}
      <Animated.View
        style={[
          bubbleStyle,
          {
            width: bubbleSize,
            height: bubbleSize,
            borderRadius: bubbleSize / 2,
            backgroundColor: bubbleColor,
            opacity: 0.85,
            shadowColor: bubbleColor,
            shadowOpacity: 0.6,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 0 },
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  vial: {
    position: 'absolute',
    borderWidth: 2,
  },
  crosshairH: {
    position: 'absolute',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  crosshairV: {
    position: 'absolute',
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
  centerDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
});
