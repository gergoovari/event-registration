import { Accelerometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type AccelerometerData = {
  x: number;
  y: number;
  z: number;
  isAvailable: boolean;
};

const UNAVAILABLE: AccelerometerData = { x: 0, y: 0, z: 1, isAvailable: false };

export function useAccelerometer(intervalMs = 16): AccelerometerData {
  const [data, setData] = useState<AccelerometerData>(
    Platform.OS === 'web' ? UNAVAILABLE : { x: 0, y: 0, z: 1, isAvailable: true }
  );

  useEffect(() => {
    if (Platform.OS === 'web') return;

    Accelerometer.setUpdateInterval(intervalMs);
    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      setData({ x, y, z, isAvailable: true });
    });

    return () => subscription.remove();
  }, [intervalMs]);

  return data;
}
