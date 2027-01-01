import * as THREE from "three";
import type { QualityTier } from "../core/Quality";

const SUN_AZIMUTH = 250 * Math.PI / 180;
const SUN_ELEVATION = 15 * Math.PI / 180;

export function addLighting(scene: THREE.Scene, tier: QualityTier): THREE.DirectionalLight {
  const sun = new THREE.DirectionalLight(0xffb878, 2.6);
  const horizontal = Math.cos(SUN_ELEVATION);
  sun.position.set(
    Math.cos(SUN_AZIMUTH) * horizontal * 70,
    Math.sin(SUN_ELEVATION) * 70,
    Math.sin(SUN_AZIMUTH) * horizontal * 70
  );
  sun.castShadow = true;
  const mapSize = tier === "high" ? 2048 : 1024;
  sun.shadow.mapSize.set(mapSize, mapSize);
  sun.shadow.camera.left = -45;
  sun.shadow.camera.right = 45;
  sun.shadow.camera.top = 45;
  sun.shadow.camera.bottom = -45;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 150;
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);
  const hemisphere = new THREE.HemisphereLight(0xffd7a8, 0x4a5a2a, 0.8);
  scene.add(hemisphere);
  const fill = new THREE.AmbientLight(0xffffff, 0.18);
  scene.add(fill);
  return sun;
}
