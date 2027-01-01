import * as THREE from "three";
import type { QualityTier } from "../core/Quality";

export class PostFxController {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.Camera;
  private tier: QualityTier;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, tier: QualityTier) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.tier = tier;
  }

  setTier(tier: QualityTier): void {
    this.tier = tier;
  }

  setExposure(value: number): void {
    this.renderer.toneMappingExposure = Math.max(0.7, Math.min(1.3, value));
  }

  render(): void {
    // The Low pipeline renders directly. High also renders directly until a tested AO pass is enabled.
    this.renderer.render(this.scene, this.camera);
  }

  get activeTier(): QualityTier {
    return this.tier;
  }

  dispose(): void {
    // No GPU post-processing targets are allocated in the P0 pipeline.
  }
}
