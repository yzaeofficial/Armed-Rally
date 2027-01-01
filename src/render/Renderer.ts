import * as THREE from "three";
import type { QualityTier } from "../core/Quality";

export interface RendererBundle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  tier: QualityTier;
  setTier(tier: QualityTier): void;
  resize(): void;
  rebuild(): void;
  dispose(): void;
}

export function createRenderer(container: HTMLElement, initialTier: QualityTier): RendererBundle {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xe2a679, 20, 60);
  const camera = new THREE.PerspectiveCamera(57, 1, 0.1, 400);
  camera.position.set(0, 4, -9);

  const renderer = new THREE.WebGLRenderer({
    antialias: initialTier === "high",
    alpha: false,
    powerPreference: "high-performance"
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.info.autoReset = true;
  container.appendChild(renderer.domElement);

  let tier = initialTier;
  const resize = (): void => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(tier === "high" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1);
    renderer.setSize(width, height, false);
  };
  const setTier = (nextTier: QualityTier): void => {
    tier = nextTier;
    renderer.shadowMap.enabled = true;
    resize();
  };
  const rebuild = (): void => {
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);
    renderer.resetState();
    resize();
  };
  const dispose = (): void => {
    renderer.dispose();
    renderer.domElement.remove();
  };
  resize();
  return {
    renderer, scene, camera,
    get tier(): QualityTier { return tier; },
    setTier, resize, rebuild, dispose
  };
}
