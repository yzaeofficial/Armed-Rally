import * as THREE from "three";
import type { QualityTier } from "../core/Quality";

export function createCarMaterial(color: number, tier: QualityTier): THREE.MeshStandardMaterial {
  if (tier === "high") {
    return new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.24,
      roughness: 0.45,
      clearcoat: 1,
      clearcoatRoughness: 0.08
    });
  }
  return new THREE.MeshStandardMaterial({ color, metalness: 0.12, roughness: 0.58 });
}

export function createRubberMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x202124, roughness: 0.92, metalness: 0 });
}

export function createGlassMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0x9db9c1,
    roughness: 0.12,
    metalness: 0.04,
    transparent: true,
    opacity: 0.36,
    transmission: 0.18
  });
}

export function createWoodMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x55402a, roughness: 0.95 });
}
