# Flash — Calm RSVP Speed Reader & Focus Sound Studio

**Flash** is a minimal, offline-capable RSVP (Rapid Serial Visual Presentation) speed reading PWA built for calm deep focus on desktop and mobile. Words flash one (or 1–3) at a time on a fixed focal point with Optimal Recognition Point (ORP) alignment, full Bangla conjunct support, and an integrated procedural Web Audio Focus Sound Studio.

## Features

- **Fixed-Axis ORP Stage**: Center-locked `1fr auto 1fr` CSS Grid keeps the ORP character on the exact same vertical axis across all word lengths and fonts, with toggleable fixation ticks, optional horizontal guide, and 8% peripheral ghost preview.
- **Bangla & Multilingual Support**: Grapheme-aware splitting via `Intl.Segmenter("bn")` plus Hasanta conjunct merging so Bangla যুক্তাক্ষর and vowel signs never split, with per-word auto-detection and Bangla UI translation toggle.
- **Drift-Free Timing Engine**: Self-correcting `performance.now()` scheduler supporting 100–1200 WPM, editable punctuation/paragraph/long-word/number multipliers, linear ramp-up, Speed Trainer (+10 WPM/min), and Adaptive rewind slowdown.
- **Focus Sound Studio (100% Procedural Web Audio)**: Up to 4 simultaneous ambient layers (Brown/Pink/White Noise, Rain, Distant Thunder, Wind, Flowing River, Ocean Waves, Fireplace, Café, Library, Fan, Crickets, Forest Birds, Alpha/Beta/Theta Binaural Beats, Alpha Isochronic Tone, Warm Drone, Ambient Piano & Soft Synth Pads) with per-layer warmth, global muffle, soft limiter, 1-tap & custom presets, offline MP3/OGG/WAV upload via IndexedDB, auto-sync, ducking, sleep timer, and Media Session controls.
- **Deep Focus Tools**: Auto-hiding chrome (`Focus Mode`), edge-dimming `Zen Mode`, blue-light warm filter, brightness dimmer, Screen Wake Lock, Pomodoro sessions with 20-20-20 eye-rest break screen, WPM calibration test, bookmarks, folders, JSON backup, 26-week activity heatmap, and `Ctrl/Cmd+K` Command Palette.
- **Offline PWA**: Installable standalone app with service worker caching, offline indicator, and Web Share Target support.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / Pause |
| `←` / `→` | Rewind / Forward 10 words |
| `Shift + ←` / `→` | Previous / Next sentence |
| `↑` / `↓` | Speed ±25 WPM |
| `R` | Restart document |
| `C` or `Esc` | Paragraph context view |
| `B` | Bookmark current position |
| `S` | Open Focus Sound Studio |
| `M` | Mute / Pause Focus Audio |
| `F` | Toggle fullscreen |
| `T` | Cycle color theme |
| `Ctrl / Cmd + K` | Command Palette |
| `?` | Keyboard shortcuts help |

## Verification

```bash
npx --yes tsx --test engine/engine.test.ts utils/stats.test.ts audio/mixer.test.ts
npm run lint
npm run build
```
