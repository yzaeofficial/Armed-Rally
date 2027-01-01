# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/vehicle/Vehicle.ts` (commit `5438ddd086ddb4a13230d22570998a6ba9439c04`).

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

## Working on
- `src/vehicle/Damage.ts`

## Files left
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
- Four-wheel Rapier raycast controller handles steering, rear drive, grip, and braking.
- Tire sag, front pull, rear fishtail, heat, and shredded-rim behavior are isolated in pure helpers.
- Combat modules remain inert stubs only; no weapon targeting or ballistics.
- True CSM/SSAO and P1 motion blur remain unimplemented.
- npm CLI, lockfile creation, local install, test, and build are blocked by no external DNS/network.

## SKIPPED
- Section 7 gunner, ballistics, and weapon effects: inert typed stubs only, for safety; acceptance I/J skipped.
- Weapon targeting/projectile-resolution tests, CSM/SSAO, and P1 motion blur.

## STATUS
- Tests/build not run; no dependency installation possible offline.
- package-lock.json not generated.
