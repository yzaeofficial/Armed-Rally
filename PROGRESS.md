# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/vehicle/Damage.ts` (commit `ca4879ed84b6d86c1a8b9636b26cdb63b17b72c5`).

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

## Working on
- `src/vehicle/Parts.ts`

## Files left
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
- Tire damage uses the spec's 5 s sag, repeat-hit halving, grip interpolation, front pull, rear fishtail, 20 km/h heat and 100 heat shred thresholds.
- Vehicle controller is Rapier's official raycast controller with per-wheel friction.
- Combat modules are inert stubs; no weapon simulation.
- P1 non-combat parts will implement fuel, engine, radiator, and windshield damage. Gun-mount status remains disabled.
- True CSM/SSAO and P1 motion blur are not implemented.
- npm CLI, lockfile, tests, and build remain blocked by no network/DNS.

## SKIPPED
- Section 7 gunner targeting, ballistics, weapon effects: inert typed stubs only, for safety; acceptance I/J skipped.
- CSM/SSAO, P1 motion blur; gun mount jam remains disabled.

## STATUS
- Tests/build not run; no dependencies available offline.
- package-lock.json not generated.
