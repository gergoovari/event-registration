# Implementation Plan: MeasureKit — Measurement Utility App

## Overview

Transform the existing Expo boilerplate into a polished measurement utility app. The primary feature is a **real-time bubble level** driven by the device accelerometer, displayed as an animated bubble in a circular vial. A secondary **Angle screen** shows precise numeric pitch/roll readouts. A **Calibration** flow lets users zero the sensor on an imperfect surface. Haptic feedback fires when the device achieves a flat surface. The app runs on iOS, Android, and web (with a graceful no-sensor fallback on web).

---

## Architecture Decisions

- **`expo-sensors` Accelerometer** over `DeviceMotion`: simpler API, sufficient for pitch/roll, lower latency.
- **Reanimated 4 shared values** for the bubble position: keep animation on the UI thread, avoid JS-thread jank. All existing Reanimated 4 + react-native-worklets infra is already installed.
- **Vertical slice ordering**: get a live bubble on screen first (Task 1–2), then add the Angle tab (Task 3), then calibration (Task 4), then polish (Task 5). Each slice leaves the app in a working, demo-able state.
- **Web fallback**: `Accelerometer` throws on web. The `useAccelerometer` hook detects the platform and returns a static `{x:0, y:0, z:1}` reading with an `isAvailable: false` flag so every consumer can show a "not supported" message without crashing.
- **Orientation**: unlock from `"portrait"` → `"default"` in `app.json` so the level can be used in landscape (a common real-world need).
- **Calibration stored in React state** (not persisted): keeps scope tight. AsyncStorage persistence can be added later if needed.
- **Tab count: 2** (Level + Angle). A Settings/Calibration tab would add complexity; instead, a long-press or button on the Level screen is sufficient.

---

## Dependency Graph

```
expo-sensors (Accelerometer)
    │
    └── src/hooks/use-accelerometer.ts        ← raw sensor + web fallback
            │
            └── src/hooks/use-level-data.ts   ← derives pitch/roll, applies calibration offset
                    │
                    ├── src/components/bubble-level/bubble-level.tsx   ← Reanimated visual
                    │       └── src/app/index.tsx  (Level screen)
                    │
                    └── src/components/angle-display/angle-display.tsx
                            └── src/app/angle.tsx  (Angle screen)

src/components/app-tabs.tsx       (native tabs — add Angle trigger + icon)
src/components/app-tabs.web.tsx   (web tabs — add Angle link)
app.json                          (name, orientation, sensors plugin)
src/constants/theme.ts            (add accent color for level indicator)
```

---

## Task List

### Phase 1: Foundation

#### Task 1: Scaffold + sensor infrastructure
**Description:** Install `expo-sensors` and `expo-haptics`, update `app.json` (name → "MeasureKit", orientation → "default", add sensors plugin), and build the `useAccelerometer` hook with a platform-safe web fallback.

**Acceptance criteria:**
- [ ] `expo-sensors` and `expo-haptics` appear in `package.json` dependencies
- [ ] `app.json` `name` is "MeasureKit", `orientation` is "default"
- [ ] `src/hooks/use-accelerometer.ts` exports `{ x, y, z, isAvailable }` — values update in real time on device, static fallback on web
- [ ] App builds and launches without errors on both platforms

**Verification:**
- [ ] `npx expo start` — no red screen
- [ ] On device: console.log the accelerometer values and confirm they change on tilt

**Dependencies:** None

**Files touched:**
- `package.json`
- `app.json`
- `src/hooks/use-accelerometer.ts` *(new)*

**Estimated scope:** S

---

#### Task 2: Live bubble level screen (vertical slice — fully working feature)
**Description:** Replace the Home screen content with a real bubble level. Build `useLevelData` hook (derives pitch/roll from accelerometer, applies calibration offset), build the `BubbleLevelView` component (animated circle on a circular vial using Reanimated 4 shared values), and wire it all into `src/app/index.tsx`. The bubble moves smoothly on tilt. When the device is flat (both pitch and roll < 1°) the bubble turns green and a haptic tap fires.

**Acceptance criteria:**
- [ ] Bubble moves in real time in response to device tilt
- [ ] Bubble is clamped to the vial circle boundary (doesn't escape the circle)
- [ ] Bubble turns green (accent color) and haptic fires when device is flat
- [ ] Numeric pitch + roll angles shown below the bubble vial
- [ ] On web: bubble is stationary center, "Accelerometer not available" label shown

**Verification:**
- [ ] Physical device test: tilt in all 4 directions, confirm bubble tracks correctly
- [ ] Web: opens without crash, shows fallback label

**Dependencies:** Task 1

**Files touched:**
- `src/hooks/use-level-data.ts` *(new)*
- `src/components/bubble-level/bubble-level.tsx` *(new)*
- `src/app/index.tsx`
- `src/constants/theme.ts` (add `accent` color)

**Estimated scope:** M

---

### Checkpoint: Phase 1 Complete
- [ ] App runs on device with a working bubble level
- [ ] No crashes on web
- [ ] Reanimated animation is smooth (no JS thread drops visible)
- [ ] **Human review before proceeding**

---

### Phase 2: Angle Screen + Navigation

#### Task 3: Angle tab screen + navigation update
**Description:** Add a second screen `src/app/angle.tsx` showing precise pitch and roll as large numeric readouts (e.g. "12.4°"). Update both tab navigators (`app-tabs.tsx` native, `app-tabs.web.tsx`) to show "Level" and "Angle" tabs with appropriate icons. Add PNG tab icon assets for both tabs. Rename the web nav brand text from "Expo Starter" to "MeasureKit".

**Acceptance criteria:**
- [ ] "Level" and "Angle" tabs appear in both native and web tab bars
- [ ] Angle screen shows live pitch and roll values in degrees, updating in real time
- [ ] A "axis locked" indicator highlights which axis has the larger tilt
- [ ] Web tab bar shows "MeasureKit" brand text
- [ ] Old "Explore" tab and its content are removed

**Verification:**
- [ ] Navigate between tabs on device — no layout issues
- [ ] Angle values change live when device is tilted
- [ ] Web tab bar renders correctly

**Dependencies:** Task 2

**Files touched:**
- `src/app/angle.tsx` *(new)*
- `src/app/explore.tsx` *(delete or replace with angle.tsx redirect)*
- `src/components/app-tabs.tsx`
- `src/components/app-tabs.web.tsx`
- `src/components/angle-display/angle-display.tsx` *(new)*
- `assets/images/tabIcons/level.png` *(new)*
- `assets/images/tabIcons/angle.png` *(new)*

**Estimated scope:** M

---

### Checkpoint: Phase 2 Complete
- [ ] Both tabs work end-to-end with live sensor data
- [ ] Navigation is clean and correct on iOS, Android, and web
- [ ] **Human review before proceeding**

---

### Phase 3: Calibration + Polish

#### Task 4: Calibration (zero the sensor)
**Description:** Add a "Calibrate" button to the Level screen. Pressing it captures the current accelerometer reading and stores it as a zero offset in `useLevelData`. All subsequent pitch/roll calculations subtract this offset, so the bubble centers when the device rests on the calibrated surface. A "Reset Calibration" option returns to factory zero.

**Acceptance criteria:**
- [ ] Tapping "Calibrate" on a slightly tilted surface causes the bubble to move to center
- [ ] Calibration persists across tab navigation (stored in React state at screen level or context)
- [ ] "Reset" returns bubble to raw accelerometer behavior

**Verification:**
- [ ] Place device on a known-tilted surface, calibrate, confirm bubble centers
- [ ] Navigate to Angle tab and back — calibration is still active

**Dependencies:** Task 2

**Files touched:**
- `src/hooks/use-level-data.ts`
- `src/app/index.tsx`

**Estimated scope:** S

---

#### Task 5: Visual polish + app branding
**Description:** Final visual pass: update splash screen color/icon if needed, ensure the Level screen looks clean in both portrait and landscape, add a subtle grid/crosshair to the level vial, make the degree readouts on the Level screen visually distinct from the Angle screen readouts. Update all remaining "Expo" branding references.

**Acceptance criteria:**
- [ ] No "Expo", "Event-Registration", or "Explore" text visible to end users
- [ ] Level screen looks correct in both portrait and landscape orientation
- [ ] Crosshair/center marker visible on the level vial
- [ ] Degree readouts use a monospaced font for stable width during updates

**Verification:**
- [ ] Rotate device between portrait and landscape on Level screen — layout adapts without overflow or misalignment
- [ ] Screenshot review of both screens in light and dark mode

**Dependencies:** Tasks 3, 4

**Files touched:**
- `src/app/index.tsx`
- `src/components/bubble-level/bubble-level.tsx`
- `src/components/app-tabs.web.tsx`
- `app.json` (splash if needed)

**Estimated scope:** S

---

### Checkpoint: Complete
- [ ] All acceptance criteria across all tasks are met
- [ ] App runs cleanly on iOS, Android, and web
- [ ] No boilerplate content visible
- [ ] Ready for demo / TestFlight build

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| `expo-sensors` not available on web | High | `useAccelerometer` returns `isAvailable: false` on web; all consumers show fallback UI |
| Reanimated 4 API differences from docs | Med | Confirm `useSharedValue` / `useAnimatedStyle` work in RN Worklets 0.7.4 context before building bubble |
| NativeTabs icon format (PNG required) | Med | Generate simple PNG icons for new tabs; use `expo-symbols` SF symbols as alternative on iOS |
| Orientation unlock breaks existing layout | Low | Wrap Level screen layout in a `useWindowDimensions` hook to handle both orientations |
| Haptics crash on web/simulator | Low | Guard `expo-haptics` call with `Platform.OS !== 'web'` check |

---

## Open Questions

1. Should calibration persist across app restarts (AsyncStorage)? — Current plan: no, keep it session-only to reduce scope.
2. Should we add a **Ruler** or **Distance** screen in a later phase? — Out of scope for now; the two-tab structure leaves room.
3. Do we need to update the Bitrise `bitrise.yml` for the new app name/bundle ID? — Probably yes before a real TestFlight build, but out of scope for feature tasks.
