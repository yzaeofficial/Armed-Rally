import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { N8AOPass } from "n8ao";
import type { QualityTier } from "../core/Quality";

const HIGH_AO_RADIUS = 0.5;
const HIGH_AO_INTENSITY = 1.7;

export class PostFxController {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.Camera;
  private tier: QualityTier;
  private composer: EffectComposer | null = null;
  private aoPass: N8AOPass | null = null;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, tier: QualityTier) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.tier = tier;
    if (tier === "high") this.enableHighTier();
  }

  setTier(tier: QualityTier): void {
    if (this.tier === tier) return;
    this.tier = tier;
    this.disableHighTier();
    if (tier === "high") this.enableHighTier();
  }

  setExposure(value: number): void {
    this.renderer.toneMappingExposure = Math.max(0.7, Math.min(1.3, value));
  }

  render(): void {
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  resize(): void {
    if (!this.composer) return;
    const width = Math.max(1, this.renderer.domElement.clientWidth);
    const height = Math.max(1, this.renderer.domElement.clientHeight);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(width, height);
  }

  rebuild(): void {
    if (this.tier !== "high") return;
    this.disableHighTier();
    this.enableHighTier();
  }

  get aoEnabled(): boolean {
    return this.aoPass !== null;
  }

  get activeTier(): QualityTier {
    return this.tier;
  }

  private enableHighTier(): void {
    const width = Math.max(1, this.renderer.domElement.clientWidth);
    const height = Math.max(1, this.renderer.domElement.clientHeight);
    const composer = new EffectComposer(this.renderer);
    const aoPass = new N8AOPass(this.scene, this.camera, width, height);

    // Three.js r188 removed SAOPass/GTAOPass from its WebGL addons.
    // N8AO supplies a maintained WebGL2 screen-space AO pass. Half resolution
    // and Performance sampling keep the extra High-tier work bounded on phones.
    aoPass.setQualityMode("Performance");
    aoPass.configuration.aoRadius = HIGH_AO_RADIUS;
    aoPass.configuration.intensity = HIGH_AO_INTENSITY;
    aoPass.configuration.halfRes = true;

    // N8AOPass renders the scene itself, so it replaces rather than follows
    // EffectComposer's ordinary RenderPass.
    composer.addPass(aoPass);
    this.composer = composer;
    this.aoPass = aoPass;
    this.resize();
  }

  private disableHighTier(): void {
    this.aoPass?.dispose();
    this.aoPass = null;
    this.composer?.dispose();
    this.composer = null;
  }

  dispose(): void {
    this.disableHighTier();
  }
}
