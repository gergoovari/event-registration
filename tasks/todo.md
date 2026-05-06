# MeasureKit — Task List

## Phase 1: Foundation

- [ ] **Task 1** — Scaffold + sensor infrastructure
  - Install `expo-sensors`, `expo-haptics`
  - Update `app.json`: name → "MeasureKit", orientation → "default"
  - Create `src/hooks/use-accelerometer.ts` with web fallback
  - _Verify: `npx expo start` clean, accelerometer values log on device_

- [ ] **Task 2** — Live bubble level screen
  - Create `src/hooks/use-level-data.ts` (pitch/roll + calibration offset)
  - Create `src/components/bubble-level/bubble-level.tsx` (Reanimated 4 animated bubble)
  - Rewrite `src/app/index.tsx` as Level screen
  - Add `accent` color to `src/constants/theme.ts`
  - _Verify: bubble moves on tilt, turns green + haptic when flat, web shows fallback_

### ✅ Checkpoint 1
- [ ] Working bubble level on device
- [ ] No crash on web
- [ ] Human review ← **stop here for review**

---

## Phase 2: Angle Screen + Navigation

- [ ] **Task 3** — Angle tab screen + navigation update
  - Create `src/app/angle.tsx` with pitch/roll numeric readouts
  - Create `src/components/angle-display/angle-display.tsx`
  - Update `src/components/app-tabs.tsx` (native): "Level" + "Angle" tabs
  - Update `src/components/app-tabs.web.tsx`: "Level" + "Angle" tabs, rename brand to "MeasureKit"
  - Add `assets/images/tabIcons/level.png` and `angle.png`
  - Delete/replace `src/app/explore.tsx`
  - _Verify: both tabs navigate correctly, angles update live_

### ✅ Checkpoint 2
- [ ] Both tabs work end-to-end
- [ ] Correct on iOS, Android, and web
- [ ] Human review ← **stop here for review**

---

## Phase 3: Calibration + Polish

- [ ] **Task 4** — Calibration
  - Add calibration offset state to `src/hooks/use-level-data.ts`
  - Add "Calibrate" + "Reset" buttons to `src/app/index.tsx`
  - _Verify: calibrate on tilted surface → bubble centers; reset → returns to raw_

- [ ] **Task 5** — Visual polish + branding
  - Landscape layout support on Level screen
  - Crosshair/center marker on vial
  - Monospaced degree readouts
  - Remove all boilerplate "Expo"/"Event-Registration" text
  - _Verify: portrait + landscape look correct; no Expo branding visible_

### ✅ Checkpoint 3 — Done
- [ ] All tasks complete
- [ ] App clean on all platforms
- [ ] Ready for demo / TestFlight build
