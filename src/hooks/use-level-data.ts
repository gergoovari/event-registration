import { useRef } from 'react';

import { useAccelerometer } from './use-accelerometer';

export type LevelData = {
  pitch: number;
  roll: number;
  isFlat: boolean;
  isAvailable: boolean;
  calibrate: () => void;
  resetCalibration: () => void;
};

const FLAT_THRESHOLD_DEG = 1.5;

function toDeg(rad: number) {
  return (rad * 180) / Math.PI;
}

export function useLevelData(): LevelData {
  const { x, y, z, isAvailable } = useAccelerometer(16);
  const offsetRef = useRef({ x: 0, y: 0 });

  const rawPitch = toDeg(Math.atan2(x, Math.sqrt(y * y + z * z)));
  const rawRoll = toDeg(Math.atan2(-y, Math.sqrt(x * x + z * z)));

  const pitch = rawPitch - offsetRef.current.x;
  const roll = rawRoll - offsetRef.current.y;

  const isFlat = Math.abs(pitch) < FLAT_THRESHOLD_DEG && Math.abs(roll) < FLAT_THRESHOLD_DEG;

  function calibrate() {
    offsetRef.current = { x: rawPitch, y: rawRoll };
  }

  function resetCalibration() {
    offsetRef.current = { x: 0, y: 0 };
  }

  return { pitch, roll, isFlat, isAvailable, calibrate, resetCalibration };
}
