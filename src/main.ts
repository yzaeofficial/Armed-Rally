import * as THREE from "three";
import { loadSettings } from "./core/Settings";
import { InputManager } from "./core/Input";
import { resolveQualityTier, QualityMonitor } from "./core/Quality";
import { FixedStepLoop } from "./core/Loop";
import { SeededRandom } from "./core/Random";
import { createPhysicsWorld, initializePhysics, stepPhysics } from "./physics/Physics";
import { createRenderer } from "./render/Renderer";
import { addGoldenHourSky } from "./render/Sky";
import { addLighting } from "./render/Lighting";
import { PostFxController } from "./render/PostFx";
import { ChaseCamera } from "./render/Camera";
import { Track } from "./world/Track";
import { createWoods } from "./world/Woods";
import { addTreeColliders } from "./world/Trees";
import { Vehicle } from "./vehicle/Vehicle";
import { EnemyDriver } from "./ai/EnemyDriver";
import { RaceManager } from "./race/Race";
import { SoundManager } from "./audio/Sound";
import { Hud } from "./ui/Hud";
import { SettingsMenu } from "./ui/ControlMenu";
import { DebugPanel } from "./ui/Debug";
import { OverlayManager } from "./ui/Overlays";

const APP = document.getElementById("app");
const START_BUTTON = document.getElementById("start-button");
const WELCOME = document.getElementById("welcome");
const RESULTS = document.getElementById("results");
const LOADING = document.getElementById("loading");
const LOADING_STEP = document.getElementById("loading-step");
const RESET_BUTTON = document.getElementById("reset-button");
const SETTINGS_BUTTON = document.getElementById("settings-button");
const RESTART_BUTTON = document.getElementById("restart-button");
const ROTATE_NOTICE = document.getElementById("rotate");
const STARTUP_ERROR = document.getElementById("startup-error");
const STARTUP_ERROR_DETAILS = document.getElementById("startup-error-details");
const COPY_STARTUP_ERROR_BUTTON = document.getElementById("copy-startup-error");
const STORAGE = loadSettings();
let lastStartupErrorDetails = "";
let runtime: GameRuntime | null = null;

interface GameRuntime {
  dispose(): void;
  restart(): void;
}

function showFatal(message: string): void {
  const notice = document.getElementById("notice");
  if (notice) {
    notice.textContent = message;
    notice.hidden = false;
  }
}

function formatStartupError(error: unknown): string {
  let name = "UnknownError";
  let message = "An unknown startup error occurred.";
  let stack = "";

  if (error instanceof Error) {
    name = error.name || name;
    message = error.message || message;
    stack = error.stack || "";
  } else if (typeof error === "object" && error !== null) {
    const candidate = error as { name?: unknown; message?: unknown; stack?: unknown };
    if (typeof candidate.name === "string" && candidate.name) name = candidate.name;
    if (typeof candidate.message === "string" && candidate.message) message = candidate.message;
    if (typeof candidate.stack === "string") stack = candidate.stack;
  } else if (typeof error === "string") {
    message = error;
  }

  const stackLines = stack ? stack.split("\\n").slice(0, 8).join("\\n") : "(stack unavailable)";
  return `${name}: ${message}\\n\\nStack (first 8 lines):\\n${stackLines}`;
}

function showStartupError(error: unknown): void {
  lastStartupErrorDetails = formatStartupError(error);
  console.error(lastStartupErrorDetails);
  if (STARTUP_ERROR_DETAILS) STARTUP_ERROR_DETAILS.textContent = lastStartupErrorDetails;
  if (STARTUP_ERROR) STARTUP_ERROR.hidden = false;
  if (LOADING) LOADING.hidden = true;
  if (START_BUTTON instanceof HTMLButtonElement) START_BUTTON.disabled = false;
}

async function copyStartupErrorDetails(): Promise<void> {
  if (!lastStartupErrorDetails) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(lastStartupErrorDetails);
    } else {
      throw new Error("Clipboard API unavailable");
    }
  } catch {
    const field = document.createElement("textarea");
    field.value = lastStartupErrorDetails;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) {
      console.error("Unable to copy startup details using the clipboard fallback.");
      return;
    }
  }
  if (COPY_STARTUP_ERROR_BUTTON) {
    COPY_STARTUP_ERROR_BUTTON.textContent = "Copied";
    window.setTimeout(() => {
      if (COPY_STARTUP_ERROR_BUTTON) COPY_STARTUP_ERROR_BUTTON.textContent = "Copy details";
    }, 1600);
  }
}

async function startGame(): Promise<void> {
  if (!APP) throw new Error("Missing #app root");
  runtime?.dispose();
  const sound = new SoundManager(STORAGE.settings);
  void sound.unlock();
  WELCOME?.setAttribute("hidden", "");
  RESULTS?.setAttribute("hidden", "");
  if (STARTUP_ERROR) STARTUP_ERROR.hidden = true;
  if (LOADING) LOADING.hidden = false;
  if (LOADING_STEP) LOADING_STEP.textContent = "Initializing physics engine…";
  await initializePhysics();
  if (LOADING_STEP) LOADING_STEP.textContent = "Generating the Woods…";
  const tier = resolveQualityTier(STORAGE.settings.qualityTier);
  const view = createRenderer(APP, tier);
  const scene = view.scene;
  const camera = view.camera;
  const track = new Track();
  const random = new SeededRandom(0x41524d59);
  addGoldenHourSky(scene);
  const lighting = addLighting(scene, camera, tier);
  const woods = createWoods(scene, track, random, tier);
  if (LOADING_STEP) LOADING_STEP.textContent = "Preparing vehicle physics…";
  const world = await createPhysicsWorld({ heights: woods.heightmap, sampleCount: woods.sampleCount, size: woods.terrainSize });
  addTreeColliders(world, woods.treeTrunks);
  if (LOADING_STEP) LOADING_STEP.textContent = "Building vehicles and race systems…";
  const playerSpawn = track.getSpawn(0);
  const player = new Vehicle(world, scene, {
    id: "player",
    position: playerSpawn.position,
    yaw: playerSpawn.yaw,
    color: 0x496e9a,
    isPlayer: true
  }, tier);
  const enemyVehicles = [1, 2].map((slot, index) => {
    const spawn = track.getSpawn(slot);
    return new Vehicle(world, scene, {
      id: `rival-${index + 1}`,
      position: spawn.position,
      yaw: spawn.yaw,
      color: 0xc0392b,
      isPlayer: false
    }, tier);
  });
  const vehicles = [player, ...enemyVehicles];
  lighting.setupMaterials();
  const postFx = new PostFxController(view.renderer, scene, camera, tier);
  const physicsFleet = vehicles.map((vehicle) => vehicle.physics);
  const contactScratch = new THREE.Vector3();
  const wheelLocalX = [0.85, -0.85, 0.85, -0.85] as const;
  const wheelLocalZ = [1.1, 1.1, -1.1, -1.1] as const;
  const drivers = enemyVehicles.map((_, index) => new EnemyDriver(track, index === 0 ? -1 : 1));
  const controls = new InputManager(document, STORAGE.settings);
  const hud = new Hud(document);
  const debug = new DebugPanel(document);
  if (STORAGE.settings.showDebug) debug.toggle();
  const settingsMenu = new SettingsMenu(document, STORAGE);
  const overlays = new OverlayManager(document);
  const chaseCamera = new ChaseCamera(camera);
  const race = new RaceManager(track, vehicles);
  const qualityMonitor = new QualityMonitor();
  let elapsed = 0;
  let wasFinished = false;
  let lastCountdownLabel = "";
  let wasPlayerInMud = false;
  let upsideDownSeconds = 0;
  let stuckSeconds = 0;
  const enemyStuckSeconds = new Float32Array(enemyVehicles.length);
  const enemyStartPositions = enemyVehicles.map((enemy) => enemy.position.clone());
  let lastFrameMs = 16.7;
  const clearingCenter = track.getPointAt(0.5);
  const recoverPlayer = (showNotice = true): void => {
    const spawn = race.lastPassedSpawn(player);
    player.reset(spawn.position, spawn.yaw);
    race.resyncVehicle(player);
    upsideDownSeconds = 0;
    stuckSeconds = 0;
    if (showNotice) overlays.showNotice("Vehicle recovered at the last checkpoint.");
  };
  const onResetButton = (): void => recoverPlayer();
  const loop = new FixedStepLoop(
    (dt) => {
      elapsed += dt;
      const rawInput = controls.update(dt, player.getSpeed());
      const playerInput = race.isGo ? rawInput : { ...rawInput, throttle: 0, brake: 1 };
      const playerInMud = woods.mud.contains(player.position);
      if (playerInMud && !wasPlayerInMud) sound.playMudSplash(player.getSpeed());
      wasPlayerInMud = playerInMud;
      player.step(dt, playerInput, elapsed, playerInMud);
      if (player.damage.effects.newlyFlat.length > 0) sound.playFlatThump();
      for (let i = 0; i < enemyVehicles.length; i += 1) {
        const enemy = enemyVehicles[i];
        const enemyMud = woods.mud.contains(enemy.position);
        const desiredInput = drivers[i]!.update(enemy, vehicles, dt, enemyMud);
        const enemyInput = race.isGo ? desiredInput : { ...desiredInput, throttle: 0, brake: 1 };
        enemy.step(dt, enemyInput, elapsed, enemyMud);
      }
      stepPhysics(world, physicsFleet, dt);
      vehicles.forEach((vehicle) => vehicle.syncForRace());
      for (const vehicle of vehicles) {
        const impactSpeed = vehicle.getSpeed();
        if (impactSpeed < 5) continue;
        const yaw = vehicle.getYaw();
        const sinYaw = Math.sin(yaw);
        const cosYaw = Math.cos(yaw);
        for (const trunk of woods.treeTrunks) {
          const dx = trunk.x - vehicle.position.x;
          const dz = trunk.z - vehicle.position.z;
          const impactRadius = trunk.radius + 1.35;
          if (dx * dx + dz * dz > impactRadius * impactRadius) continue;
          const localX = dx * cosYaw - dz * sinYaw;
          const localZ = dx * sinYaw + dz * cosYaw;
          const hitZ = localZ > 0.2 ? 1.15 : -1.0;
          contactScratch.set(localX, 0.75, hitZ);
          const part = vehicle.applyCollisionImpact(contactScratch, elapsed);
          let nearestWheel = 0;
          let nearestWheelDistance = Number.POSITIVE_INFINITY;
          for (let wheelIndex = 0; wheelIndex < 4; wheelIndex += 1) {
            const wheelDx = localX - wheelLocalX[wheelIndex]!;
            const wheelDz = localZ - wheelLocalZ[wheelIndex]!;
            const wheelDistance = wheelDx * wheelDx + wheelDz * wheelDz;
            if (wheelDistance < nearestWheelDistance) {
              nearestWheelDistance = wheelDistance;
              nearestWheel = wheelIndex;
            }
          }
          const tireHit = nearestWheelDistance < 2.25 ? vehicle.applyTireImpact(nearestWheel) : false;
          if (part !== "none" || tireHit) {
            sound.playCollision(Math.min(0.8, 0.2 + impactSpeed / 30));
            break;
          }
        }
      }
      for (let i = 0; i < enemyVehicles.length; i += 1) {
        const enemy = enemyVehicles[i]!;
        const outsideGrid = enemy.position.distanceToSquared(enemyStartPositions[i]!) > 25;
        enemyStuckSeconds[i] = enemy.getSpeed() < 0.5 && enemy.lastInput.throttle > 0.5 && outsideGrid
          ? enemyStuckSeconds[i]! + dt : 0;
        if (enemy.position.y < -20 || enemyStuckSeconds[i]! >= 5) {
          const spawn = race.lastPassedSpawn(enemy);
          enemy.reset(spawn.position, spawn.yaw);
          race.resyncVehicle(enemy);
          enemyStuckSeconds[i] = 0;
        }
      }
      race.update(dt);
      const playerRotation = player.physics.body.rotation();
      const chassisUpY = 1 - 2 * (playerRotation.x * playerRotation.x + playerRotation.z * playerRotation.z);
      upsideDownSeconds = chassisUpY < 0 ? upsideDownSeconds + dt : 0;
      const outsideGrid = player.position.distanceToSquared(playerSpawn.position) > 100;
      stuckSeconds = player.getSpeed() < 0.5 && player.lastInput.throttle > 0.5 && outsideGrid
        ? stuckSeconds + dt : 0;
      if (player.position.y < -20 || upsideDownSeconds >= 2 || stuckSeconds >= 5) recoverPlayer();
      if (race.countdownLabel && race.countdownLabel !== lastCountdownLabel) {
        overlays.showNotice(race.countdownLabel, 700);
      }
      lastCountdownLabel = race.countdownLabel;
      hud.update(player, race);
      sound.updateVehicle(player.getSpeed(), player.lastInput, dt, player.damage);
      const clearingDistance = player.position.distanceTo(clearingCenter);
      const clearingBlend = 1 - THREE.MathUtils.smoothstep(clearingDistance, 15, 25);
      if (scene.fog instanceof THREE.Fog) {
        const clearingFar = 60 + 50 * clearingBlend;
        scene.fog.far = Math.max(35, clearingFar - (60 - player.partStatus.visibilityFar));
      }
      qualityMonitor.update(lastFrameMs, dt);
      if (qualityMonitor.shouldDrop && view.tier === "high") {
        view.setTier("low");
        lighting.setTier("low");
        postFx.setTier("low");
        overlays.showNotice("Performance mode: switched to LOW quality.");
      }
      if (race.finished && !wasFinished) {
        wasFinished = true;
        overlays.showResults(race.resultsText());
      }
      if (controls.consumeReset()) recoverPlayer();
      if (controls.consumeDebugToggle()) debug.toggle();
    },
    (alpha, frameMs) => {
      lastFrameMs = frameMs;
      player.interpolate(alpha);
      for (const enemy of enemyVehicles) enemy.interpolate(alpha);
      chaseCamera.follow(player.model, 1 / 60);
      lighting.update();
      postFx.render();
      debug.update(view.renderer, player, controls.current, race, sound, view.tier, lighting.cascadeCount, postFx.aoEnabled);
    }
  );
  const onResize = (): void => {
    view.resize();
    postFx.resize();
  };
  const onQuality = (event: Event): void => {
    const preference = (event as CustomEvent<"auto" | "low" | "high">).detail;
    const nextTier = resolveQualityTier(preference);
    view.setTier(nextTier);
    lighting.setTier(nextTier);
    postFx.setTier(nextTier);
  };
  const onExposure = (event: Event): void => {
    const exposure = (event as CustomEvent<number>).detail;
    postFx.setExposure(exposure);
  };
  const onVisibility = (): void => {
    if (document.hidden) {
      loop.pause();
      sound.pause();
    } else {
      loop.resume();
      void sound.resume();
    }
  };
  const onContextLost = (event: Event): void => {
    event.preventDefault();
    loop.pause();
    overlays.showNotice("Graphics paused: restoring WebGL context…");
  };
  const onContextRestored = (): void => {
    view.rebuild();
    lighting.rebuild();
    postFx.rebuild();
    overlays.showNotice("Graphics restored.");
    loop.resume();
  };
  view.renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  view.renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);
  window.addEventListener("resize", onResize);
  window.addEventListener("armedrally:quality", onQuality);
  window.addEventListener("armedrally:exposure", onExposure);
  document.addEventListener("visibilitychange", onVisibility);
  void sound.unlock();
  loop.start();
  settingsMenu.onResume = (): void => loop.resume();
  settingsMenu.onPause = (): void => loop.pause();
  settingsMenu.openButton = SETTINGS_BUTTON;
  settingsMenu.bind();
  const onRestart = (): void => {
    overlays.hideResults();
    race.restart();
    vehicles.forEach((vehicle, index) => {
      const spawn = track.getSpawn(index);
      vehicle.reset(spawn.position, spawn.yaw);
      race.resyncVehicle(vehicle);
    });
    enemyStuckSeconds.fill(0);
    elapsed = 0;
    wasFinished = false;
    lastCountdownLabel = "";
  };
  RESTART_BUTTON?.addEventListener("click", onRestart);
  RESET_BUTTON?.addEventListener("click", onResetButton);
  if (LOADING) LOADING.hidden = true;
  window.addEventListener("armedrally:restart", onRestart);

  runtime = {
    restart: () => {
      race.restart();
      vehicles.forEach((vehicle, index) => {
        const spawn = track.getSpawn(index);
        vehicle.reset(spawn.position, spawn.yaw);
        race.resyncVehicle(vehicle);
      });
      enemyStuckSeconds.fill(0);
      elapsed = 0;
      wasFinished = false;
      wasPlayerInMud = false;
      upsideDownSeconds = 0;
      stuckSeconds = 0;
      overlays.hideResults();
    },
    dispose: () => {
      loop.stop();
      controls.dispose();
      sound.dispose();
      postFx.dispose();
      lighting.dispose();
      settingsMenu.dispose();
      RESTART_BUTTON?.removeEventListener("click", onRestart);
      RESET_BUTTON?.removeEventListener("click", onResetButton);
      window.removeEventListener("armedrally:restart", onRestart);
      overlays.dispose();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("armedrally:quality", onQuality);
      window.removeEventListener("armedrally:exposure", onExposure);
      document.removeEventListener("visibilitychange", onVisibility);
      view.renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      view.renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      vehicles.forEach((vehicle) => vehicle.dispose());
      world.free();
      view.dispose();
    }
  };
}

function checkWebGL2(): boolean {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2"));
}

if (!checkWebGL2()) {
  WELCOME?.setAttribute("hidden", "");
  showFatal("WebGL2 is required. Please open Armed Rally in a browser with WebGL2 enabled.");
} else {
  START_BUTTON?.addEventListener("click", () => {
    if (START_BUTTON instanceof HTMLButtonElement) START_BUTTON.disabled = true;
    void startGame().catch((error: unknown) => {
      showStartupError(error);
    });
  });
  if (ROTATE_NOTICE && window.matchMedia("(orientation: landscape)").matches) {
    ROTATE_NOTICE.hidden = true;
  }
  COPY_STARTUP_ERROR_BUTTON?.addEventListener("click", () => {
    void copyStartupErrorDetails();
  });
  window.addEventListener("error", (event) => {
    showStartupError(event.error ?? new Error(event.message || "A runtime error occurred."));
  });
  window.addEventListener("unhandledrejection", (event) => {
    showStartupError(event.reason);
  });
}
