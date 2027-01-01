import { loadSettings } from "./core/Settings";
import { InputManager } from "./core/Input";
import { resolveQualityTier, QualityMonitor } from "./core/Quality";
import { FixedStepLoop } from "./core/Loop";
import { SeededRandom } from "./core/Random";
import { createPhysicsWorld, stepPhysics } from "./physics/Physics";
import { createRenderer } from "./render/Renderer";
import { addGoldenHourSky } from "./render/Sky";
import { addLighting } from "./render/Lighting";
import { ChaseCamera } from "./render/Camera";
import { Track } from "./world/Track";
import { createWoods } from "./world/Woods";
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
const SETTINGS_BUTTON = document.getElementById("settings-button");
const RESTART_BUTTON = document.getElementById("restart-button");
const ROTATE_NOTICE = document.getElementById("rotate");
const STORAGE = loadSettings();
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

async function startGame(): Promise<void> {
  if (!APP) throw new Error("Missing #app root");
  runtime?.dispose();
  const sound = new SoundManager(STORAGE.settings);
  void sound.unlock();
  WELCOME?.setAttribute("hidden", "");
  RESULTS?.setAttribute("hidden", "");
  const tier = resolveQualityTier(STORAGE.settings.qualityTier);
  const view = createRenderer(APP, tier);
  const scene = view.scene;
  const camera = view.camera;
  const track = new Track();
  const random = new SeededRandom(0x41524d59);
  addGoldenHourSky(scene);
  addLighting(scene, tier);
  const woods = createWoods(scene, track, random, tier);
  const world = await createPhysicsWorld({ heights: woods.heightmap, sampleCount: woods.sampleCount, size: woods.terrainSize });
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
  const physicsFleet = vehicles.map((vehicle) => vehicle.physics);
  const drivers = enemyVehicles.map((_, index) => new EnemyDriver(track, index === 0 ? -1 : 1));
  const controls = new InputManager(document, STORAGE.settings);
  const hud = new Hud(document);
  const debug = new DebugPanel(document);
  const settingsMenu = new SettingsMenu(document, STORAGE);
  const overlays = new OverlayManager(document);
  const chaseCamera = new ChaseCamera(camera);
  const race = new RaceManager(track, vehicles);
  const qualityMonitor = new QualityMonitor();
  let elapsed = 0;
  let wasFinished = false;
  let lastCountdownLabel = "";
  let wasPlayerInMud = false;
  let lastFrameMs = 16.7;
  const loop = new FixedStepLoop(
    (dt) => {
      elapsed += dt;
      const rawInput = controls.update(dt);
      const playerInput = race.isGo ? rawInput : { ...rawInput, throttle: 0, brake: 1 };
      const playerInMud = woods.mud.contains(player.position);
      if (playerInMud && !wasPlayerInMud) sound.playMudSplash(player.getSpeed());
      wasPlayerInMud = playerInMud;
      player.step(dt, playerInput, elapsed, playerInMud);
      for (let i = 0; i < enemyVehicles.length; i += 1) {
        const enemy = enemyVehicles[i];
        const enemyMud = woods.mud.contains(enemy.position);
        const desiredInput = drivers[i]!.update(enemy, vehicles, dt, enemyMud);
        const enemyInput = race.isGo ? desiredInput : { ...desiredInput, throttle: 0, brake: 1 };
        enemy.step(dt, enemyInput, elapsed, enemyMud);
      }
      stepPhysics(world, physicsFleet, dt);
      vehicles.forEach((vehicle) => vehicle.syncForRace());
      race.update(dt);
      if (race.countdownLabel && race.countdownLabel !== lastCountdownLabel) {
        overlays.showNotice(race.countdownLabel, 700);
      }
      lastCountdownLabel = race.countdownLabel;
      hud.update(player, race);
      sound.updateVehicle(player.getSpeed(), player.lastInput, dt, player.damage);
      qualityMonitor.update(lastFrameMs, dt);
      if (qualityMonitor.shouldDrop && view.tier === "high") {
        view.setTier("low");
        overlays.showNotice("Performance mode: switched to LOW quality.");
      }
      if (race.finished && !wasFinished) {
        wasFinished = true;
        overlays.showResults(race.resultsText());
      }
      if (controls.consumeReset()) {
        const spawn = race.lastPassedSpawn(player);
        player.reset(spawn.position, spawn.yaw);
      }
      if (controls.consumeDebugToggle()) debug.toggle();
    },
    (alpha, frameMs) => {
      lastFrameMs = frameMs;
      player.interpolate(alpha);
      for (const enemy of enemyVehicles) enemy.interpolate(alpha);
      chaseCamera.follow(player.model, 1 / 60);
      view.renderer.render(scene, camera);
      debug.update(view.renderer, player, controls.current, race, sound);
    }
  );
  const onResize = (): void => view.resize();
  const onQuality = (event: Event): void => {
    const preference = (event as CustomEvent<"auto" | "low" | "high">).detail;
    view.setTier(resolveQualityTier(preference));
  };
  const onExposure = (event: Event): void => {
    const exposure = (event as CustomEvent<number>).detail;
    view.renderer.toneMappingExposure = Math.max(0.7, Math.min(1.3, exposure));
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
    });
    elapsed = 0;
    wasFinished = false;
    lastCountdownLabel = "";
  };
  RESTART_BUTTON?.addEventListener("click", onRestart);
  window.addEventListener("armedrally:restart", onRestart);

  runtime = {
    restart: () => {
      race.restart();
      vehicles.forEach((vehicle, index) => {
        const spawn = track.getSpawn(index);
        vehicle.reset(spawn.position, spawn.yaw);
      });
      elapsed = 0;
      wasFinished = false;
      wasPlayerInMud = false;
      overlays.hideResults();
    },
    dispose: () => {
      loop.stop();
      controls.dispose();
      sound.dispose();
      settingsMenu.dispose();
      RESTART_BUTTON?.removeEventListener("click", onRestart);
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
    void startGame().catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown startup error";
      showFatal(`Unable to start: ${message}`);
    });
  });
  if (ROTATE_NOTICE && window.matchMedia("(orientation: landscape)").matches) {
    ROTATE_NOTICE.hidden = true;
  }
  window.addEventListener("error", (event) => {
    showFatal(event.message || "A runtime error occurred.");
  }, { once: true });
}
