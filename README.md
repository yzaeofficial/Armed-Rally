# Armed Rally

Armed Rally is a landscape, touch-first arcade rally prototype built with Vite, TypeScript, Three.js, and Rapier. Vehicle geometry, scenery, textures, interface elements, and non-combat audio are generated locally at runtime; no remote asset requests are required.

## Requirements

- Node.js 20 or newer.
- A browser with WebGL2 (iPhone Safari 16+, Android Chrome, or a current desktop browser).

## Run

```sh
npm ci
npm run dev
```

## Verify

```sh
npm test
npm run build
npm run preview
```

Open the dev URL, rotate to landscape, and press **Start Race**. Touch controls support steering and braking with separate fingers. Desktop uses A/D or arrow keys to steer, W/Up for manual throttle when enabled, S/Down for brake, Space for handbrake, R to recover, Esc for settings, and F3 for diagnostics.

## Structure

- `src/core`: settings, input, quality selection, procedural assets, and fixed-step loop.
- `src/physics`: Rapier world setup and vehicle tuning.
- `src/render`: renderer, materials, procedural textures, lighting, sky, camera, probes, and post effects.
- `src/world`: Woods map, track centerline, trees, and mud patches.
- `src/vehicle`: procedural car model, handling, tire damage, and part state.
- `src/ai` and `src/race`: opponent driving and checkpoint/lap progression.
- `src/audio`: synthesized engine, tire, collision, and ambience sounds.
- `src/ui`: HUD, controls, settings, overlays, and diagnostics.

Combat modules are disabled no-op interfaces. No targeting or projectile simulation is included.

The simulation uses a fixed 60 Hz step with bounded catch-up. WebGL2 is required. The game pauses when hidden, uses localStorage defensively, and does not request external fonts, models, textures, or sounds. Optional local audio, texture, and lighting files are documented in `public/`.
