import * as THREE from "three";
import { createCarMaterial, createGlassMaterial, createRubberMaterial } from "../render/Materials";
import type { QualityTier } from "../core/Quality";

export interface CarModelParts {
  root: THREE.Group;
  wheels: THREE.Group[];
  tireMeshes: THREE.Mesh[];
  wheelRims: THREE.Mesh[];
  driverHead: THREE.Group;
  passenger: THREE.Group;
}

const WHEEL_POSITIONS = [
  [0.85, 0.4, 1.1], [-0.85, 0.4, 1.1],
  [0.85, 0.4, -1.1], [-0.85, 0.4, -1.1]
] as const;

function makeBox(parent: THREE.Object3D, size: [number, number, number], position: [number, number, number], material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeFigure(parent: THREE.Object3D, x: number, clothingColor: number): { group: THREE.Group; headPivot: THREE.Group } {
  const group = new THREE.Group();
  group.position.set(x, 0.63, 0.08);
  parent.add(group);
  const clothing = new THREE.MeshStandardMaterial({ color: clothingColor, roughness: 0.85 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xb88361, roughness: 0.8 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x24282b, roughness: 0.9 });
  makeBox(group, [0.34, 0.42, 0.25], [0, 0.45, -0.08], clothing);
  makeBox(group, [0.11, 0.32, 0.12], [-0.19, 0.45, 0.08], clothing).rotation.z = -0.35;
  makeBox(group, [0.11, 0.32, 0.12], [0.19, 0.45, 0.08], clothing).rotation.z = 0.35;
  makeBox(group, [0.13, 0.34, 0.14], [-0.1, 0.17, 0.15], dark).rotation.x = -0.8;
  makeBox(group, [0.13, 0.34, 0.14], [0.1, 0.17, 0.15], dark).rotation.x = -0.8;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 8), skin);
  neck.position.y = 0.73;
  group.add(neck);
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.8, -0.03);
  group.add(headPivot);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), skin);
  head.position.y = 0.08;
  head.castShadow = true;
  headPivot.add(head);
  return { group, headPivot };
}

function makeWheel(wheel: THREE.Group, radius: number, width: number, material: THREE.Material, segments: number): THREE.Mesh {
  const geometry = new THREE.CylinderGeometry(radius, radius, width, segments, 1, false);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.z = Math.PI / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  wheel.add(mesh);
  return mesh;
}

export function createCarModel(color: number, tier: QualityTier = "low"): CarModelParts {
  const root = new THREE.Group();
  root.name = "procedural-rally-car";
  const paint = createCarMaterial(color, tier);
  const trim = new THREE.MeshStandardMaterial({ color: 0x22272a, metalness: 0.35, roughness: 0.58 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x9ba2a5, metalness: 0.8, roughness: 0.3 });
  const glass = createGlassMaterial();
  const rubber = createRubberMaterial();

  // Separate connected volumes produce a robust stylized body silhouette with low draw-call overhead.
  makeBox(root, [1.55, 0.42, 3.35], [0, 0.42, 0], paint);
  makeBox(root, [1.48, 0.18, 1.02], [0, 0.61, 1.12], paint);
  makeBox(root, [1.48, 0.16, 0.82], [0, 0.59, -1.18], paint);
  makeBox(root, [1.62, 0.2, 0.18], [0, 0.28, 1.75], trim);
  makeBox(root, [1.62, 0.2, 0.18], [0, 0.28, -1.75], trim);
  makeBox(root, [1.28, 0.62, 1.62], [0, 1.02, -0.05], paint);
  makeBox(root, [1.18, 0.42, 1.5], [0, 1.06, -0.05], glass);
  makeBox(root, [1.22, 0.1, 0.12], [0, 1.36, 0.72], paint);
  makeBox(root, [1.22, 0.1, 0.12], [0, 1.36, -0.82], paint);
  makeBox(root, [1.16, 0.38, 0.06], [0, 1.05, 0.79], glass);
  makeBox(root, [1.16, 0.38, 0.06], [0, 1.05, -0.88], glass);
  for (const x of [-0.56, 0.56]) {
    const headlight = new THREE.MeshStandardMaterial({ color: 0xe2c68a, emissive: 0x33210c });
    const taillight = new THREE.MeshStandardMaterial({ color: 0xb83429, emissive: 0x300500 });
    makeBox(root, [0.24, 0.12, 0.07], [x, 0.69, 1.63], headlight);
    makeBox(root, [0.22, 0.12, 0.07], [x, 0.65, -1.62], taillight);
    makeBox(root, [0.08, 0.18, 0.24], [x * 1.58, 0.74, 0.1], trim);
    makeBox(root, [0.12, 0.07, 0.28], [x * 1.58, 0.86, 0.06], glass);
  }
  makeBox(root, [1.35, 0.05, 1.48], [0, 1.55, -0.05], trim);
  for (const x of [-0.55, 0.55]) {
    makeBox(root, [0.06, 0.12, 1.5], [x, 1.61, -0.05], metal);
    makeBox(root, [0.08, 0.08, 0.62], [x * 0.95, 0.88, -0.1], metal);
  }

  const driver = makeFigure(root, 0.32, 0x364b57);
  const passenger = makeFigure(root, -0.32, 0x70533d);
  const wheels: THREE.Group[] = [];
  const tireMeshes: THREE.Mesh[] = [];
  const wheelRims: THREE.Mesh[] = [];
  for (const [x, y, z] of WHEEL_POSITIONS) {
    const wheel = new THREE.Group();
    wheel.position.set(x, y, z);
    root.add(wheel);
    wheels.push(wheel);
    tireMeshes.push(makeWheel(wheel, 0.4, 0.25, rubber, tier === "high" ? 32 : 12));
    wheelRims.push(makeWheel(wheel, 0.235, 0.27, metal, tier === "high" ? 24 : 12));
    const spokeMat = metal;
    for (let spoke = 0; spoke < 5; spoke += 1) {
      const angle = spoke * Math.PI * 2 / 5;
      const shape = makeBox(wheel, [0.055, 0.31, 0.06], [Math.cos(angle) * 0.08, Math.sin(angle) * 0.08, 0.15], spokeMat);
      shape.rotation.z = angle;
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.29, 12), trim);
    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);
  }
  return { root, wheels, tireMeshes, wheelRims, driverHead: driver.headPivot, passenger: passenger.group };
}
