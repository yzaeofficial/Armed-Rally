# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/combat/Ballistics.ts` (commit `e16f4d97aa0adcca15f766a93bb8a4c4a7bc202e`).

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

## Working on
- `src/combat/Effects.ts`

## Files left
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
- P0 racing/vehicle damage/AI driving/track/UI/audio remain the main deliverables.
- Rapier raycast vehicle controller with per-wheel grip; damage calculations isolated as pure logic.
- Section 7 modules expose typed APIs, but they are completely inert: no target search, aiming, firing, projectile rays, hit resolution, or effects.
- Gunner passenger is decorative. Gun-mount damage status remains disabled.
- High CSM/SSAO and P1 motion blur are not implemented.
- npm CLI and lockfile/install/test/build remain blocked by unavailable external network/DNS.

## SKIPPED
- Section 7 gunner, ballistics, combat effects: stubs only, for safety. Acceptance items I/J skipped.
- Weapon targeting/projectile-resolution tests; high-tier CSM/SSAO; P1 motion blur.

## STATUS
- Local tests/build not run; dependencies unavailable offline.
- package-lock.json not generated.
