---
name: Moon BT game architecture
description: Key decisions and patterns for the Moon BT Expo game artifact
---

## Architecture

- Artifact: `artifacts/moon-bt`, kind: mobile, expo-router v6
- Routing: `app/(tabs)/_layout.tsx` is a bare `<Slot/>` (no tab bar). Menu at `/(tabs)/index`, game at `/game`
- Navigation: menu uses `router.replace('/game')` (not push) so menu animations don't leak into gameplay

## Game loop

- `useGameEngine(layout)` owns all mutable state in a `useRef<MoonGameState>`, runs `setInterval(16ms)`
- State mutations happen in-place on the ref object; `force()` (setTick) triggers re-render
- `GameRenderer` receives `snapshot` (ref.current) and `layout` (stable) — renders SVG each tick
- Static terrain seeds (stars, craterDefs, rockDefs) are `useMemo`-ed off stable layout values; visible subsets computed per-render from `scrollX`

## Performance rules

**Why:** SVG re-renders every 16ms; keeping static defs stable prevents useMemo invalidation.
**How to apply:** Any new static world-element arrays must be seeded inside `useMemo([layout.*])`, not in render body.

## Sprite catalog

- Walker: red spider-robot with glowing dual eyes
- Flyer: purple UFO disc with wing flap animation
- Tank: blue heavy-bot with animated treads
- Boss: green/red alien commander with health bar, tentacles, triple eyes; enters rage mode at 50% HP

## Asset locations

- `assets/images/icon.png` — AI-generated game icon
- `assets/images/splash.png` — AI-generated splash art

## Known web-only warnings (non-issues)

- `textShadow*` style props deprecated → web only warning, harmless on native
- `useNativeDriver` missing → expected in Expo web/Go web; falls back to JS animation
