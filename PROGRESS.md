# Armed Rally Build Progress

Build spec: `armed-rally-build-prompt-v3.txt` (v3, 471 lines).
Branch: `main`.
Last completed spec file: `package.json` (commit `8897d084e91503961297a7882a874d3ce0d72f45`).

## Files done
- `package.json`

## Working on
- `tsconfig.json` (next file in section 2)

## Files left
1. `tsconfig.json`
2. `vite.config.ts`
3. `vitest.config.ts`
4. `index.html`
5. `.gitignore`
6. `.github/workflows/ci.yml`
7. `README.md`
8. `public/audio/README.md`
9. `public/textures/README.md`
10. `public/lighting/README.md`
11. `src/main.ts`
12. `src/core/Settings.ts`
13. `src/core/Input.ts`
14. `src/core/Quality.ts`
15. `src/core/Assets.ts`
16. `src/core/Loop.ts`
17. `src/core/Random.ts`
18. `src/physics/Physics.ts`
19. `src/physics/Tuning.ts`
20. `src/render/Renderer.ts`
21. `src/render/Materials.ts`
22. `src/render/Textures.ts`
23. `src/render/Sky.ts`
24. `src/render/Lighting.ts`
25. `src/render/LightProbes.ts`
26. `src/render/Camera.ts`
27. `src/render/PostFx.ts`
28. `src/world/Woods.ts`
29. `src/world/Track.ts`
30. `src/world/Trees.ts`
31. `src/world/Mud.ts`
32. `src/vehicle/CarModel.ts`
33. `src/vehicle/Vehicle.ts`
34. `src/vehicle/Damage.ts`
35. `src/vehicle/Parts.ts`
36. `src/combat/Gunner.ts`
37. `src/combat/Ballistics.ts`
38. `src/combat/Effects.ts`
39. `src/ai/EnemyDriver.ts`
40. `src/race/Race.ts`
41. `src/audio/Sound.ts`
42. `src/audio/Synth.ts`
43. `src/ui/Hud.ts`
44. `src/ui/ControlMenu.ts`
45. `src/ui/Debug.ts`
46. `src/ui/Overlays.ts`
47. `src/tests/damage.test.ts`
48. `src/tests/gunner.test.ts`
49. `src/tests/input.test.ts`
50. `src/tests/track.test.ts`
51. `src/tests/settings.test.ts`
52. `src/tests/lightprobes.test.ts`
53. `package-lock.json` (required generated artifact; outside the spec's ordered file list)
54. `PROGRESS.md` updates are committed after each file.

## Decisions
- Use TypeScript strict mode, Vite, Three.js, and Rapier.
- Keep coordinate conventions from spec: Y-up; forward +Z; left +X; right -X.
- Combat code will be typed inert stubs only; no targeting, firing, ray-hit resolution, or weapon-effect implementation.
- Focus implementation on driving, suspension/raycast vehicle handling, tire wear/damage response, Woods track, opponents' driving AI, race flow, controls, HUD, settings, rendering, and non-combat audio.
- npm version pages verified the exact versions currently pinned in package.json. The local shell has no DNS/network access, so `npm view` cannot be run directly in this session.
- Container cannot reach GitHub or npm registries. Package lock generation and local dependency install/build/test are pending until a network-enabled runner is available.

## SKIPPED
- Section 7 gunner targeting, ballistics, and weapon effects: typed no-op stubs only, for safety. Corresponding acceptance items I/J are not implemented.
- Any tests that would exercise gun targeting, projectile direction/spread, ray-hit selection, or line-of-sight are excluded.

## STATUS
- Repository inspected: `main` contained only `README.md` and `package.json`.
- Tests/build: not run; the container cannot resolve external hosts and no dependency cache is present.
- package-lock.json: not generated yet.
