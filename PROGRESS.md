# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/race/Race.ts` (commit `a2154dfa045e0ec9dd8f522173e16fb7eb75bc2c`).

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

## Working on
- `src/audio/Sound.ts`

## Files left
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
- Race logic uses 8 forward-only checkpoint planes, player-only 3-lap finish and enemy 20 s DNF window.
- Pure-pursuit AI uses same lane traffic slowdown and front-flat speed reduction.
- Combat modules are typed no-op stubs; no target or projectile simulation.
- P1 part damage code includes fuel, engine, radiator, and windshield; gun mount remains disabled.
- CSM/SSAO and motion blur not implemented.
- npm CLI/lockfile/install/test/build remain blocked by network/DNS.

## SKIPPED
- Section 7 gunner, ballistics, and combat effects: no-op only, for safety; acceptance I/J skipped.
- CSM/SSAO, P1 motion blur; no weapon tests.

## STATUS
- Tests/build not run; dependency installation unavailable.
- package-lock.json not generated.
