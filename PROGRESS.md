# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/world/Trees.ts` (commit `1f98c8e9d841ade362702ff4f0b93ae8a6822112`).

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

## Working on
- `src/world/Mud.ts`

## Files left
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
- Rapier's official four-wheel raycast vehicle controller is used; wheel friction is scaled by tire condition.
- Terrain and track are procedural; tree placement uses deterministic rejection sampling.
- High tier uses a higher-resolution directional shadow map. True CSM, SSAO, and P1 motion blur are not implemented.
- Combat modules remain inert typed stubs only; no targeting, firing, hit resolution, or weapon effects.
- Exact dependency versions are published on npm; local npm CLI/lockfile/install/test/build are blocked by network/DNS unavailability.

## SKIPPED
- Section 7 gunner, ballistics, and weapon effects: no-op stubs only, for safety; acceptance items I/J skipped.
- No weapon-targeting or projectile-resolution tests.
- True CSM/SSAO and P1 motion blur skipped.

## STATUS
- Repo inspected before editing; initially only README.md and package.json.
- Local test/build not run; no installed dependencies.
- package-lock.json not generated.
