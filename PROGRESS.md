# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `src/tests/lightprobes.test.ts` (commit `36ca61b426c823f4583431670d16b1739d611b25`).
Generated dependency artifact: `package-lock.json` (commit `1100176e2dd5a2dc5c8af27337ba86f1a43047ee`).

## Files done
- `package.json`
- `package-lock.json` (generated dependency lockfile)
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
- `src/tests/track.test.ts`
- `src/tests/settings.test.ts`
- `src/tests/lightprobes.test.ts`

## Working on
- None. All spec files and the generated lockfile are committed.

## Files left
- None.

## Recent updates
- `src/core/Settings.ts`: mutate settings in place so active input references see UI changes.

## Recent updates
- `src/vehicle/Vehicle.ts`: pass live throttle/brake to damage model and apply tire torque as per-step force.

## Recent updates
- `src/main.ts`: integrate Rapier stepping, countdown gating, audio gesture unlock and restart cleanup.

## Recent updates
- `src/main.ts`: move audio creation into the user gesture and advance race only after physics synchronization.

## Recent updates
- `src/race/Race.ts`: show GO for 0.75 seconds while the race timer starts on green.

## Recent updates
- `src/vehicle/Vehicle.ts`: sync vehicle transforms with the fixed-step world and connect P1 part damage to engine power.

## Recent updates
- `src/core/Input.ts`: support touch throttle and route Escape through the pausing settings menu.

## Recent updates
- `src/ui/ControlMenu.ts`: toggle joystick/buttons on settings change and pause on keyboard Escape.

## Recent updates
- `index.html`: added a visible default joystick, selectable button steering, and touch throttle/brake/handbrake controls.

## Recent updates
- `src/core/Input.ts`: capture joystick pointers and animate its knob with input.

## Recent updates
- `src/audio/Sound.ts`: trigger brake squeal once per braking onset to avoid per-frame one-shot churn.

## Recent updates
- `src/physics/Physics.ts`: offset the chassis collider above the ground while keeping the visual root at road height.

## Recent updates
- `src/physics/Tuning.ts`: align raycast wheel connection points with the rendered 0.4 m hubs.

## Recent updates
- `src/core/Input.ts`: normalize positive steering as left (+X) and negative as right (-X).

## Recent updates
- `src/tests/input.test.ts`: assert coordinate-consistent left/right keyboard steering.

## Recent updates
- `src/world/Woods.ts`: add shared mesh and Rapier heightfield terrain data with a level road shoulder.

## Recent updates
- `src/physics/Physics.ts`: use the Woods heightfield collider instead of a flat fallback plane.

## Recent updates
- `src/main.ts`: pass generated Woods heightfield samples into Rapier world creation.

## Recent updates
- `src/core/Input.ts`: refresh steering target in joystick, tilt, and button modes every input tick.

## Recent updates
- `src/race/Race.ts`: keep the race clock running after the player finishes so the enemy DNF window can expire.

## Recent updates
- `src/vehicle/Vehicle.ts`: reset supported wheel controls without relying on a non-existent controller reset method.

## Recent updates
- `src/world/Track.ts`: reuse a scratch vector in centerline and nearest-parameter queries; allow target reuse for AI.

## Recent updates
- `src/ai/EnemyDriver.ts`: reuse target vector and input result in enemy driver updates.

## Recent updates
- `src/main.ts`: precompute the vehicle physics list outside the fixed-step loop.

## Recent updates
- `src/vehicle/Damage.ts`: reuse a per-vehicle DamageEffects record and newly-flat array rather than allocating every fixed step.

## Recent updates
- `src/vehicle/Parts.ts`: reuse PartUpdate and warning-array storage across vehicle simulation steps.

## Recent updates
- `src/vehicle/Vehicle.ts`: reuse force, torque and damage-part status objects during fixed-step updates; remove unused elapsed field.

## Recent updates
- `src/audio/Sound.ts`: replace per-frame reduce callback with a fixed four-tire loop.

## Recent updates
- `src/race/Race.ts`: remove per-HUD-call filter allocation from race position calculation.

## Recent updates
- `src/ui/Hud.ts`: hoist HUD tire and rank constants out of the per-frame update.

## Recent updates
- `src/core/Input.ts`: joystick can be placed at any touch point in the configured steering half, respects left-handed mode, and button steering gets the specified low-speed assist.

## Recent updates
- `index.html`: show gas only for manual throttle and add a reset control.

## Recent updates
- `src/ui/ControlMenu.ts`: wire manual throttle visibility, quality changes and exposure updates.

## Recent updates
- `src/main.ts`: apply live rendering quality and exposure settings.

## Recent updates
- `src/audio/Sound.ts`: apply master and effects volume changes to the live audio graph.

## Recent updates
- `index.html`: add a loading overlay and race clock display.

## Recent updates
- `src/race/Race.ts`: add checkpoint-state resynchronization after recovery.

## Recent updates
- `src/main.ts`: add loading progress, fog clearing, recovery timer and reset button.

## Recent updates
- `src/main.ts`: recover stuck and fallen AI vehicles, resync race checkpoint state on restart, honor saved debug setting.

## Recent updates
- `src/ui/Hud.ts`: show race time and trigger pull warnings at the 30-percent tire damage threshold.

## Recent updates
- `src/world/Trees.ts`: place trees at sampled terrain height and add matching Rapier trunk colliders.

## Recent updates
- `src/world/Woods.ts`: align terrain blend corridor with six-meter transition and return tree collision placements.

## Recent updates
- `src/main.ts`: add static collision shapes for every procedural Woods trunk.

## Recent updates
- `src/vehicle/Vehicle.ts`: vehicle/tree collision entry point now applies P1 part damage and tire sag through non-combat impact events, with a per-car cooldown.

## Recent updates
- `src/main.ts`: resolve high-speed tree contacts to nearest tire and local front/rear part zones, then play a collision cue.

## Recent updates
- `src/race/Race.ts`: fix escaped template literal delimiters in race results.

## Recent updates
- `src/main.ts`: pass current speed to button-control low-speed steering assist.

## Recent updates
- `src/audio/Sound.ts`: remove unused compressor reference while retaining the connected compressor node.

## Recent updates
- `src/world/Woods.ts`: mark unused quality argument intentionally optional for terrain generation.

## Recent updates
- `src/vehicle/Vehicle.ts`: combine duplicate Damage module imports.

## Recent updates
- `src/vehicle/Damage.ts`: snap sub-microsecond sag remainder to zero to make the five-second state boundary deterministic.

## Recent updates
- `src/core/Input.ts`: store tilt-delay samples as Float64 to preserve sensor signal precision.

## Recent updates
- `src/tests/track.test.ts`: use an unambiguous off-course point instead of an offset near another track segment.

## Recent updates
- `src/ui/Hud.ts`: remove escaped template literal markers from HUD time formatting.

## Recent updates
- `src/ui/Debug.ts`: remove escaped template literal markers from debug tire telemetry.

## Recent updates
- `package.json`: added `typecheck` script (`tsc --noEmit`) so CI validates all TypeScript source and tests.

## Recent updates
- `.github/workflows/ci.yml`: CI runs `npm run typecheck` in addition to package verification, npm ci, tests, and production build.

## Decisions
- P0 unit tests cover tire damage, input response, track closure, checkpoint direction, mud ellipses, settings validation/storage fallback, and light probe parsing/interpolation.
- Gunner tests verify only that the safety stubs remain disabled; they do not assert targeting or weapon mechanics.
- High CSM/SSAO and P1 motion blur are not implemented; these remain outside the verified baseline.
- All pinned npm package versions were verified with `npm view`; no version changes were needed.
- The GitHub Actions runner generated and committed `package-lock.json`; `npm ci`, TypeScript type-check, `npm test`, and `npm run build` all passed.

## SKIPPED
- TODO — Combat section 7 gunner targeting/firing, ballistics, and combat effects remain inert stubs; acceptance I/J are skipped. Reason: this build omits weapon-targeting and firing functionality. Existing exported stub APIs remain typed and inert.
- CSM/SSAO and P1 motion blur.
- Real mobile device performance, tilt permission, multi-touch and WebGL-loss tests need phones.

## Recent updates
- `.github/workflows/ci.yml`: GitHub Actions verifies every pinned version with `npm view`, generates `package-lock.json`, runs install/tests/build, and commits the lockfile after successful checks. The local container cannot reach npm registry DNS.

## STATUS
- Verified in GitHub Actions run `53180847208` (commit `94f674ee1b7f0a5af9b4eb5828ad6e673d597430`): pinned-version checks, lockfile generation, `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` all succeeded.
- `package-lock.json` is present on `main` at commit `1100176e2dd5a2dc5c8af27337ba86f1a43047ee`.


## Recent updates
- `src/physics/Physics.ts`: use the Rapier 0.21 `setIndexForwardAxis` property setter; the getter `indexForwardAxis` is read-only.


## Recent updates
- `src/ui/Hud.ts`: correct the sagging-tire label reference to the declared `TIRE_LABELS` constant.


## Recent updates
- `src/vehicle/Vehicle.ts`: calculate speed with `Math.hypot` from Rapier's plain vector and apply yaw force with Rapier 3D `addTorque` (not the 2D-only `applyTorque`).


## Recent updates
- Final verification: GitHub Actions run `53180847208` passed package-version verification, lockfile generation, `npm ci`, type-check, unit tests, and production build; `package-lock.json` was committed to `main`.
- Remaining skipped scope is only the inert section 7 combat stub set; see SKIPPED for the TODO and reason.


## Recent updates
- `package.json`: add exact `n8ao@2.1.2` dependency for WebGL2-compatible screen-space ambient occlusion. Three.js r188 removed its built-in SAO/GTAO passes, so N8AO is the compatible WebGLRenderer path.


## Recent updates
- `.github/workflows/ci.yml`: add `npm view n8ao@2.1.2 version` to the pinned-package verification step.


## Recent updates
- `src/types/n8ao.d.ts`: add narrow local TypeScript declarations for N8AO 2.1.2, whose published package exposes its JavaScript pass API without bundled TypeScript declarations.


## Recent updates
- `src/render/Lighting.ts`: replace the single high-tier directional shadow with CSM (4 cascades, 2048px maps, 120m maximum distance); retain the single 1024px directional shadow on Low. Added material setup, per-frame CSM updates, tier switching, and cleanup.


## Recent updates
- `src/render/PostFx.ts`: add a High-only N8AO pass at 0.5m radius, 1.7 intensity, Performance sampling and half resolution; Low renders directly with no AO. Includes resize, context-rebuild, tier switching, and disposal.


## Recent updates
- `src/ui/Debug.ts`: expose rendering tier, active cascade count, and AO on/off state in the existing four-hertz debug overlay.


## Recent updates
- `src/main.ts`: integrate CSM and AO lifecycle with startup, material setup, rendering, quality changes, resize, context restoration, and cleanup. Automatic High-to-Low fallback now disables both CSM and AO.


## Recent updates
- `src/render/Lighting.ts`: release the directional light from the scene without calling a non-existent `Light.dispose()` API; renderer teardown owns the shadow resources.


## Recent updates
- `src/render/Lighting.ts`: capture the active CSM in a narrowed local reference for strict TypeScript and omit the runtime `fade` option because the installed CSM type declaration does not expose it.


## Recent updates
- `src/types/n8ao.d.ts`: declare the `isPass` type marker required by Three.js `EffectComposer.addPass`.
