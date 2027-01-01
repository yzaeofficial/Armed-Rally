# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/tests/input.test.ts` (commit `f2dd41a8b7c0a6435465d5d4e985d1e7f8d445e2`).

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
- `src/tests/damage.test.ts`
- `src/tests/gunner.test.ts`
- `src/tests/input.test.ts`
- `src/tests/damage.test.ts`
- `src/tests/gunner.test.ts`
- `src/tests/input.test.ts`

## Working on
- `src/tests/track.test.ts`

## Files left
- `src/tests/track.test.ts`
- `src/tests/settings.test.ts`
- `src/tests/lightprobes.test.ts`
- `package-lock.json` (required generated artifact; outside the spec's ordered file list)

## Recent updates
- `src/race/Race.ts`: recompute the previous signed distance against the next expected checkpoint after a valid pass, avoiding stale-plane crossing state.

## Recent updates
- `src/race/Race.ts`: exported the pure forward-crossing predicate so tests can assert that reverse passes are ignored.

## Decisions
- Racing systems and damage tests cover sag timing, grip, pull torque, fishtail, heat/shred, input mappings and stub-safe combat boundaries.
- Gunner/ballistic/effect tests assert disabled state only. They do not test aiming, targeting, spread, ray intersection, or weapon effects.
- Combat interfaces remain no-op stubs.
- True CSM/SSAO and P1 motion blur are not implemented.
- Exact npm versions are published; CLI, lockfile, install, test and build are blocked by DNS/network unavailable in container.

## SKIPPED
- Section 7 live combat systems and related acceptance I/J.
- Gun targeting/projectile-resolution tests, CSM/SSAO, P1 motion blur.
- Device behavior and performance acceptance items require phones.

## STATUS
- Tests/build have not run; dependencies unavailable offline.
- package-lock.json not generated yet.
