import * as THREE from "three";
import type { QualityTier } from "../core/Quality";

const TEXTURE_NAMES = [
  "paint_base", "paint_normal", "paint_roughness", "dirt_mask",
  "rubber_normal", "rim_roughness", "road_albedo", "road_normal",
  "mud_albedo", "bark_albedo", "leaf_albedo"
] as const;

function hashPixel(x: number, y: number, seed: number): number {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

function makeCanvasTexture(size: number, seed: number, name: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is unavailable for procedural textures");
  const image = context.createImageData(size, size);
  const isColor = name.endsWith("albedo") || name === "paint_base" || name === "bark_albedo" || name === "leaf_albedo";
  const base = name.includes("mud") ? [68, 43, 26] : name.includes("road") ? [118, 91, 60] :
    name.includes("bark") ? [84, 59, 37] : name.includes("leaf") ? [65, 93, 47] :
    name.includes("rubber") ? [75, 75, 75] : [132, 132, 132];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const noise = (hashPixel(x, y, seed) - 0.5) * 36;
      const index = (y * size + x) * 4;
      image.data[index] = Math.max(0, Math.min(255, base[0]! + noise));
      image.data[index + 1] = Math.max(0, Math.min(255, base[1]! + noise));
      image.data[index + 2] = Math.max(0, Math.min(255, base[2]! + noise));
      image.data[index + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.name = name;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 2;
  texture.needsUpdate = true;
  return texture;
}

export function createProceduralTextures(tier: QualityTier, seed = 1): Record<string, THREE.CanvasTexture> {
  const size = tier === "high" ? 1024 : 512;
  const textures: Record<string, THREE.CanvasTexture> = {};
  for (let index = 0; index < TEXTURE_NAMES.length; index += 1) {
    const name = TEXTURE_NAMES[index]!;
    textures[name] = makeCanvasTexture(size, seed + index * 17, name);
  }
  return textures;
}
