# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/core/Settings.ts` (commit `8d485fd9f312f391b5d69841edce72601cef557b`).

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

## Working on
- `src/core/Input.ts`

## Files left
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
- `src/tests/damage.test.ts`
- `src/tests/gunner.test.ts`
- `src/tests/input.test.ts`
- `src/tests/track.test.ts`
- `src/tests/settings.test.ts`
- `src/tests/lightprobes.test.ts`
- `package-lock.json` (required generated artifact; outside the spec's ordered file list)

## Decisions
- Strict TypeScript; Y-up, forward +Z, left +X, right -X.
- Combat modules will be typed no-op stubs only; no targeting, firing, hit resolution, or weapon-effect implementation.
- Focus on permitted racing, vehicle handling/damage, Woods track, opponent driving, race flow, controls, HUD, settings, rendering, and non-combat audio.
- Exact dependency versions are confirmed published on npm. The local `npm view` CLI cannot run because this container has no network/DNS.
- Package lock and local npm checks remain blocked by the unavailable registry connection.

## SKIPPED
- Section 7 gunner targeting, ballistics, and weapon effects: no-op stubs only, for safety; acceptance items I/J are skipped.
- No tests for targeting, projectile direction/spread, hit selection, or line-of-sight.

## STATUS
- Repo inspected before editing; it initially contained only `README.md` and `package.json`.
- Local tests/build not run: no installed dependencies and no npm network access.
- `package-lock.json` not generated yet.
