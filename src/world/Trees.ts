import * as THREE from "three";
import { SeededRandom } from "../core/Random";
import { createWoodMaterial } from "../render/Materials";
import { Track } from "./Track";

const TREE_CANDIDATE_LIMIT = 2500;
const TREE_MIN_TRACK_DISTANCE = 7;
const TREE_MIN_SPACING = 4;
const TREE_PALETTE = [0x315239, 0x3d6040, 0x4a6b43, 0x526f46, 0x294833];

export function createTreeInstances(
  scene: THREE.Scene,
  track: Track,
  random: SeededRandom,
  requestedCount: number
): number {
  const positions: THREE.Vector3[] = [];
  for (let attempt = 0; attempt < TREE_CANDIDATE_LIMIT && positions.length < requestedCount; attempt += 1) {
    const candidate = new THREE.Vector3(random.range(-123, 123), 0, random.range(-123, 123));
    if (track.distanceToCenterline(candidate) < TREE_MIN_TRACK_DISTANCE) continue;
    let tooClose = false;
    for (const existing of positions) {
      if (candidate.distanceToSquared(existing) < TREE_MIN_SPACING * TREE_MIN_SPACING) {
        tooClose = true;
        break;
      }
    }
    if (!tooClose) positions.push(candidate);
  }

  const trunkGeometry = new THREE.CylinderGeometry(0.35, 0.43, 3.5, 8);
  const canopyGeometry = new THREE.IcosahedronGeometry(2.1, 1);
  const trunkMesh = new THREE.InstancedMesh(trunkGeometry, createWoodMaterial(), positions.length);
  const canopyMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.98, vertexColors: false });
  const canopyMesh = new THREE.InstancedMesh(canopyGeometry, canopyMaterial, positions.length);
  const transform = new THREE.Object3D();
  const color = new THREE.Color();
  for (let index = 0; index < positions.length; index += 1) {
    const point = positions[index]!;
    const scale = random.range(0.8, 1.35);
    transform.position.set(point.x, 1.75, point.z);
    transform.rotation.set(0, random.range(0, Math.PI * 2), 0);
    transform.scale.setScalar(scale);
    transform.updateMatrix();
    trunkMesh.setMatrixAt(index, transform.matrix);
    transform.position.y = 4.0 * scale;
    transform.scale.setScalar(scale);
    transform.updateMatrix();
    canopyMesh.setMatrixAt(index, transform.matrix);
    color.setHex(TREE_PALETTE[random.integer(0, TREE_PALETTE.length)]!);
    canopyMesh.setColorAt(index, color);
  }
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  canopyMesh.castShadow = true;
  scene.add(trunkMesh, canopyMesh);
  return positions.length;
}
