# WOODLANDS

A dark, mature-rated, narrative-driven 2D RPG built with a modular HTML5 Canvas + Web Audio API engine, designed mobile- and iPad-first (`100dvh`, safe areas, HiDPI Retina scaling, floating virtual touch controls, and iOS/iPadOS audio unlock).

## Project Architecture (Expandable for Future Chapters)

- `index.html`, `styles.css`, `manifest.json` — Responsive iPad/mobile-first shell, Void & Vibrance UI, overlays, and virtual touch controls.
- `assets/logo.png` — Transparent processed Woodlands game logo.
- `src/main.js` — Main HiDPI Retina game loop & scene router (`unlock` → `boot` → `title` → `world` ↔ `battle`).
- `src/engine/` — Reusable core RPG engine:
  - `state.js` — Party stats, inventory, story flags, journal, settings, and 3-slot `localStorage` save manager.
  - `audio.js` — Full procedural Web Audio API synthesizer (warning drone, 30s AAA studio score, title music-box loop, adaptive biome themes, boss battle theme, voice blips, combat SFX).
  - `input.js` — Unified Keyboard, Mouse, and iPad floating virtual joystick + A/B/Menu buttons.
  - `particles.js` — Ambient spores, crimson blood splatters, persistent decals, slash arcs, and sparks.
  - `dialogue.js` — Undertale/Deltarune-inspired dialogue box with animated procedural portraits, rich color/shake/wave markup, and branching choices.
  - `cutscene.js` — Async scripted cutscene engine (choreography, camera pans/shakes, crimson flashes, blood bursts, audio cues, battles).
  - `world.js` — 2D tile/room exploration engine with companion breadcrumb following, blinking root eyes, neon rivers, Save Lanterns, and dynamic lighting.
  - `battle.js` — Turn-based FIGHT/ACT/ITEM/MERCY + real-time bullet-hell dodging arena (virtual stick or direct finger-drag).
  - `ui_modals.js` — Shared Settings and Save/Load slot modals.
- `src/scenes/` — `boot.js` (Mature Content Warning + AAA `LJSTUDIOS` / `PRESENTED BY LIAM` intro) and `title.js` (Logo reveal + Main Menu).
- `src/content/chapter1/` — Modular Chapter 1 content (`rooms.js`, `cutscenes.js`, `enemies.js`, `items.js`). Add `src/content/chapter2/` in the same format to expand the story!