# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/render/LightProbes.ts` (commit `f3fc935eb32f33e4ecc7480e41f1622314c6b317`).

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

## Working on
- `src/render/Camera.ts`

## Files left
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
- Rapier `World.createVehicleController()` creates the four-wheel `DynamicRayCastVehicleController`; its per-wheel grip setter is used.
- Strict TypeScript; Y-up, forward +Z, left +X, right -X.
- Combat modules remain inert typed stubs; no targeting, firing, hit resolution, or weapon effects.
- High tier currently uses a single higher-resolution shadow map; true CSM and SSAO remain unimplemented.
- Exact dependencies are published on npm; local `npm view`, lockfile generation, install, tests, and build are blocked by no DNS/network access.

## SKIPPED
- Section 7 gunner, ballistics, and weapon effects: no-op stubs only, for safety; acceptance items I/J skipped.
- No weapon-targeting or projectile-resolution tests.
- P1 motion blur and true high-tier CSM/SSAO not implemented.

## STATUS
- Repo was inspected before edits; initially only `README.md` and `package.json`.
- Local tests/build not run; dependencies unavailable offline.
- `package-lock.json` not generated yet.
