# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/ui/Overlays.ts` (commit `351a8b0ac309e3171a954058fddee914a25e8a25`).

## Files done
- `package.json`
- `tsconfig.json`
- `vite.config.ts`
- `vitest.config.ts`
- `index.html`
- `.gitignore`
- `.github/workflows/ci.yml`
- `README.md`
- `public/audio/README.md`
- `public/textures/README.md`
- `public/lighting/README.md`
- `src/main.ts`
- `src/core/Settings.ts`
- `src/core/Input.ts`
- `src/core/Quality.ts`
- `src/core/Assets.ts`
- `src/core/Loop.ts`
- `src/core/Random.ts`
- `src/physics/Physics.ts`
- `src/physics/Tuning.ts`
- `src/render/Renderer.ts`
- `src/render/Materials.ts`
- `src/render/Textures.ts`
- `src/render/Sky.ts`
- `src/render/Lighting.ts`
- `src/render/LightProbes.ts`
- `src/render/Camera.ts`
- `src/render/PostFx.ts`
- `src/world/Woods.ts`
- `src/world/Track.ts`
- `src/world/Trees.ts`
- `src/world/Mud.ts`
- `src/vehicle/CarModel.ts`
- `src/vehicle/Vehicle.ts`
- `src/vehicle/Damage.ts`
- `src/vehicle/Parts.ts`
- `src/combat/Gunner.ts`
- `src/combat/Ballistics.ts`
- `src/combat/Effects.ts`
- `src/ai/EnemyDriver.ts`
- `src/race/Race.ts`
- `src/audio/Sound.ts`
- `src/audio/Synth.ts`
- `src/ui/Hud.ts`
- `src/ui/ControlMenu.ts`
- `src/ui/Debug.ts`
- `src/ui/Overlays.ts`

## Working on
- `src/tests/damage.test.ts`

## Files left
- `src/tests/damage.test.ts`
- `src/tests/gunner.test.ts`
- `src/tests/input.test.ts`
- `src/tests/track.test.ts`
- `src/tests/settings.test.ts`
- `src/tests/lightprobes.test.ts`
- `package-lock.json` (required generated artifact; outside the spec's ordered file list)

## Recent updates
- `src/core/Input.ts` updated: keyboard mapping extracted as a pure helper; removed invalid `speedAssist` field access.

## Decisions
- HUD presents speed, lap/time, rank and tire states; passenger status is "PASSENGER IDLE" because combat is disabled.
- Settings are persisted defensively to localStorage and include control, quality, volume and display preferences.
- Diagnostics update at 4 Hz and expose renderer/runtime counters.
- Audio remains procedural and racing-focused; no weapons sound bus or recipe.
- Combat modules are inert typed stubs only.
- CSM/SSAO and motion blur remain unimplemented.
- npm CLI, lockfile, tests, and build remain blocked by no network/DNS.

## SKIPPED
- Section 7 combat and combat effects: stubs only, for safety.
- CSM/SSAO, P1 motion blur; weapon tests are excluded.

## STATUS
- Tests/build not run; dependency installation unavailable.
- package-lock.json not generated.
