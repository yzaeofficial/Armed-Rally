import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { SeededRandom } from "../core/Random";
import { createWoodMaterial } from "../render/Materials";
import { Track } from "./Track";

const TREE_CANDIDATE_LIMIT = 2500;
const TREE_MIN_TRACK_DISTANCE = 7;
const TREE_MIN_SPACING = 4;
const TREE_PALETTE = [0x315239, 0x3d6040, 0x4a6b43, 0x526f46, 0x294833] as const;

export interface TreeTrunk {
  x: number;
  y: number;
  z: number;
  radius: number;
  height: number;
}

export function createTreeInstances(
  scene: THREE.Scene,
  track: Track,
  random: SeededRandom,
  requestedCount: number,
  getGroundHeight: (x: number, z: number) => number
): TreeTrunk[] {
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
    if (!tooClose) {
      candidate.y = getGroundHeight(candidate.x, candidate.z);
      positions.push(candidate);
    }
  }

  const trunkGeometry = new THREE.CylinderGeometry(0.35, 0.43, 3.5, 8);
  const canopyGeometry = new THREE.IcosahedronGeometry(2.1, 1);
  const trunkMesh = new THREE.InstancedMesh(trunkGeometry, createWoodMaterial(), positions.length);
  const canopyMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.98, vertexColors: false });
  const canopyMesh = new THREE.InstancedMesh(canopyGeometry, canopyMaterial, positions.length);
  const transform = new THREE.Object3D();
  const color = new THREE.Color();
  const trunks: TreeTrunk[] = [];
  for (let index = 0; index < positions.length; index += 1) {
    const point = positions[index]!;
    const scale = random.range(0.8, 1.35);
    transform.position.set(point.x, point.y + 1.75 * scale, point.z);
    transform.rotation.set(0, random.range(0, Math.PI * 2), 0);
    transform.scale.setScalar(scale);
    transform.updateMatrix();
    trunkMesh.setMatrixAt(index, transform.matrix);
    transform.position.y = point.y + 4.0 * scale;
    transform.updateMatrix();
    canopyMesh.setMatrixAt(index, transform.matrix);
    color.setHex(TREE_PALETTE[random.integer(0, TREE_PALETTE.length)]!);
    canopyMesh.setColorAt(index, color);
    trunks.push({
      x: point.x,
      y: point.y,
      z: point.z,
      radius: 0.43 * scale,
      height: 3.5 * scale
    });
  }
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  canopyMesh.castShadow = true;
  scene.add(trunkMesh, canopyMesh);
  return trunks;
}

export function validateTreeTrunks(trunks: readonly TreeTrunk[]): void {
  for (let index = 0; index < trunks.length; index += 1) {
    const trunk = trunks[index]!;
    if (![trunk.x, trunk.y, trunk.z, trunk.radius, trunk.height].every(Number.isFinite) ||
        trunk.radius <= 0 || trunk.height <= 0) {
      throw new RangeError(`Invalid tree collider data at index ${index}: ${JSON.stringify(trunk)}`);
    }
  }
}

export function addTreeColliders(world: RAPIER.World, trunks: readonly TreeTrunk[]): RAPIER.RigidBody {
  validateTreeTrunks(trunks);
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  for (const trunk of trunks) {
    const collider = RAPIER.ColliderDesc.cylinder(trunk.height / 2, trunk.radius)
      .setTranslation(trunk.x, trunk.y + trunk.height / 2, trunk.z)
      .setFriction(0.85)
      .setRestitution(0.02);
    world.createCollider(collider, body);
  }
  return body;
}
