import * as THREE from "three";
import type { QualityTier } from "../core/Quality";
import { SeededRandom, smoothNoise2D } from "../core/Random";
import { Track } from "./Track";
import { createTreeInstances, type TreeTrunk } from "./Trees";
import { createMudPatches } from "./Mud";

const TERRAIN_SIZE = 260;
const TERRAIN_HALF = TERRAIN_SIZE / 2;
const TERRAIN_SAMPLES = 131;
const ROAD_WIDTH = 8;
const ROAD_SEGMENTS = 320;

export interface WoodsResult {
  mud: ReturnType<typeof createMudPatches>;
  treeCount: number;
  treeTrunks: TreeTrunk[];
  road: THREE.Mesh;
  heightmap: Float32Array;
  terrainSize: number;
  sampleCount: number;
}

function terrainHeight(x: number, z: number, seed: number): number {
  const waves = Math.sin(x * 0.031) * 1.25 + Math.sin(z * 0.027 + 1.7) * 1.1 +
    Math.sin((x + z) * 0.018) * 0.75;
  return Math.max(-4, Math.min(4, waves + smoothNoise2D(x * 0.08, z * 0.08, seed) * 0.75));
}

function getGroundHeight(x: number, z: number, track: Track): number {
  const distance = track.distanceToCenterline(new THREE.Vector3(x, 0, z));
  const blend = THREE.MathUtils.smoothstep(distance, 6, 12);
  return terrainHeight(x, z, 41) * blend - 0.04;
}

function createTerrain(track: Track): { mesh: THREE.Mesh; heightmap: Float32Array } {
  const positions: number[] = [];
  const indices: number[] = [];
  const heightmap = new Float32Array(TERRAIN_SAMPLES * TERRAIN_SAMPLES);
  // Rapier heightfields store each X column contiguously, with Z changing fastest.
  for (let z = 0; z < TERRAIN_SAMPLES; z += 1) {
    for (let x = 0; x < TERRAIN_SAMPLES; x += 1) {
      const worldX = -TERRAIN_HALF + x * 2;
      const worldZ = -TERRAIN_HALF + z * 2;
      const y = getGroundHeight(worldX, worldZ, track);
      heightmap[x * TERRAIN_SAMPLES + z] = y;
      positions.push(worldX, y, worldZ);
      if (x < TERRAIN_SAMPLES - 1 && z < TERRAIN_SAMPLES - 1) {
        const a = z * TERRAIN_SAMPLES + x;
        const b = a + 1;
        const c = a + TERRAIN_SAMPLES;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ color: 0x55623b, roughness: 1 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "woods-heightfield";
  mesh.receiveShadow = true;
  return { mesh, heightmap };
}

function createRoad(track: Track): THREE.Mesh {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let index = 0; index <= ROAD_SEGMENTS; index += 1) {
    const t = index / ROAD_SEGMENTS;
    const center = track.getPointAt(t);
    const tangent = track.getTangentAt(t);
    const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    const left = center.clone().addScaledVector(side, ROAD_WIDTH / 2);
    const right = center.clone().addScaledVector(side, -ROAD_WIDTH / 2);
    positions.push(left.x, 0.025, left.z, right.x, 0.025, right.z);
    uvs.push(0, t * 40, 1, t * 40);
    if (index < ROAD_SEGMENTS) {
      const a = index * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ color: 0x887052, roughness: 1, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "woods-dirt-road";
  mesh.receiveShadow = true;
  return mesh;
}

export function createWoods(
  scene: THREE.Scene,
  track: Track,
  random: SeededRandom,
  _tier: QualityTier
): WoodsResult {
  const terrain = createTerrain(track);
  const road = createRoad(track);
  scene.add(terrain.mesh, road);
  const treeTrunks = createTreeInstances(
    scene,
    track,
    random,
    140,
    (x, z) => getGroundHeight(x, z, track)
  );
  const mud = createMudPatches(track);
  mud.addMeshes(scene);
  return {
    mud,
    treeCount: treeTrunks.length,
    treeTrunks,
    road,
    heightmap: terrain.heightmap,
    terrainSize: TERRAIN_SIZE,
    sampleCount: TERRAIN_SAMPLES
  };
}
