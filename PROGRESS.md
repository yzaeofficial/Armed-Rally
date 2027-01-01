# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `.github/workflows/ci.yml` (commit `f3b9cba870fa924a252a46d7f9189d9be6988703`).

## Files done
- `package.json`
- `tsconfig.json`
- `vite.config.ts`
- `vitest.config.ts`
- `index.html`
- `.gitignore`
- `.github/workflows/ci.yml`

## Working on
- `README.md`

## Files left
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
- `src/tests/damage.test.ts`
- `src/tests/gunner.test.ts`
- `src/tests/input.test.ts`
- `src/tests/track.test.ts`
- `src/tests/settings.test.ts`
- `src/tests/lightprobes.test.ts`
- `package-lock.json` (required generated artifact; outside the spec's ordered file list)

## Decisions
- Strict TypeScript; coordinate conventions: Y-up, forward +Z, left +X, right -X.
- Combat modules are typed no-op stubs only: no targeting, firing, ray-hit resolution, or weapon-effect implementation.
- Implement the permitted driving, vehicle handling and damage simulation, Woods track, AI driving, race flow, controls, HUD, settings, rendering, and non-combat audio.
- Exact dependency versions are published on npm. The local `npm view` CLI cannot execute because the container has no DNS/network access.
- Package lock, dependency installation, tests, and build remain pending because the container cannot reach npm.

## SKIPPED
- Section 7 gunner targeting, ballistics, and weapon effects: no-op stubs only, for safety; acceptance items I/J are skipped.
- No tests for targeting, projectile spread/direction, hit selection, or line-of-sight.

## STATUS
- Repository inspected: `main` initially contained only `README.md` and `package.json`.
- `npm test` / `npm run build`: not run; no network and no dependency cache.
- `package-lock.json`: not generated.
