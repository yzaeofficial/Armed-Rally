import * as THREE from "three";
import type { InputState } from "../core/Input";
import type { Vehicle } from "../vehicle/Vehicle";
import type { RaceManager } from "../race/Race";
import type { SoundManager } from "../audio/Sound";
import type { QualityTier } from "../core/Quality";

export class DebugPanel {
  private readonly element: HTMLElement | null;
  private enabled: boolean;
  private accumulator = 0;
  private frames = 0;
  private fps = 0;
  private readonly clock = new THREE.Clock();

  constructor(documentRef: Document) {
    this.element = documentRef.getElementById("debug");
    this.enabled = false;
    if (this.element) this.element.hidden = true;
  }

  toggle(): void {
    this.enabled = !this.enabled;
    if (this.element) this.element.hidden = !this.enabled;
  }

  update(
    renderer: THREE.WebGLRenderer,
    vehicle: Vehicle,
    input: InputState,
    race: RaceManager,
    sound: SoundManager,
    tier: QualityTier,
    cascadeCount: number,
    aoEnabled: boolean
  ): void {
    if (!this.enabled || !this.element) return;
    const dt = Math.min(0.1, this.clock.getDelta());
    this.accumulator += dt;
    this.frames += 1;
    if (this.accumulator < 0.25) return;
    this.fps = this.frames / this.accumulator;
    this.accumulator = 0;
    this.frames = 0;
    const info = renderer.info;
    const tires = vehicle.damage.tires.map((tire, index) =>
      `T${index}: h=${tire.health.toFixed(0)} sag=${tire.sagRemaining.toFixed(2)} flat=${tire.isFlat} grip=${tire.isFlat ? "0.35" : tire.sagRemaining > 0 ? (0.6 + 0.4 * tire.health / 100).toFixed(2) : "1.00"}`
    ).join("\n");
    this.element.textContent = [
      `FPS ${this.fps.toFixed(1)} · draws ${info.render.calls} · tris ${info.render.triangles} · textures ${info.memory.textures}`,
      `Tier: ${tier.toUpperCase()} · cascades ${cascadeCount} · AO ${aoEnabled ? "ON" : "OFF"}`,
      `Speed ${(vehicle.getSpeed() * 3.6).toFixed(1)} km/h · position ${race.getPosition(vehicle)} · yaw ${(vehicle.getYaw() * 180 / Math.PI).toFixed(1)}°`,
      `Input steer ${input.steer.toFixed(2)} throttle ${input.throttle.toFixed(2)} brake ${input.brake.toFixed(2)}`,
      `Heat ${vehicle.damage.heat.toFixed(1)} shredded ${vehicle.damage.shredded}`,
      tires,
      `Race ${race.elapsedSeconds.toFixed(1)}s · audio ${sound.contextState} · voices ${sound.voiceCount}`,
      "F3: hide diagnostics"
    ].join("\n");
  }
}
