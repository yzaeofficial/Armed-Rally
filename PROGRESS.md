# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/render/Materials.ts` (commit `8ff77daed18a1c5d2a12a1f7e8c89dea6e211d55`).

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

## Working on
- `src/render/Textures.ts`

## Files left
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
- Rapier's official `World.createVehicleController()` creates a `DynamicRayCastVehicleController`; wheel grip is applied through `setWheelFrictionSlip` and `setWheelSideFrictionStiffness`.
- Strict TypeScript; Y-up, forward +Z, left +X, right -X.
- Combat modules remain inert typed stubs; no targeting, firing, hit resolution, or weapon-effect implementation.
- npm package pages confirm exact pinned versions; local CLI verification and dependency installation are blocked by lack of network/DNS.
- Package lock, tests, and build remain pending.

## SKIPPED
- Section 7 gunner targeting, ballistics, and weapon effects: no-op stubs only, for safety; acceptance items I/J are skipped.
- No tests for targeting, projectile direction/spread, hit selection, or line-of-sight.

## STATUS
- Repo inspected before edits; initially only `README.md` and `package.json`.
- Local tests/build not run; no dependencies available offline.
- `package-lock.json` not generated.
