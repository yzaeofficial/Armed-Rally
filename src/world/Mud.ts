import * as THREE from "three";
import { Track } from "./Track";

const MUD_PARAMETERS = [0.12, 0.38, 0.61, 0.84] as const;
const MUD_HALF_LENGTH = 4.5;
const MUD_HALF_WIDTH = 2.5;

export interface MudPatch {
  center: THREE.Vector3;
  tangent: THREE.Vector3;
  side: THREE.Vector3;
}

export class MudField {
  readonly patches: MudPatch[];

  constructor(patches: MudPatch[]) {
    this.patches = patches;
  }

  contains(position: THREE.Vector3): boolean {
    for (const patch of this.patches) {
      const deltaX = position.x - patch.center.x;
      const deltaZ = position.z - patch.center.z;
      const along = deltaX * patch.tangent.x + deltaZ * patch.tangent.z;
      const across = deltaX * patch.side.x + deltaZ * patch.side.z;
      const normalized = (along * along) / (MUD_HALF_LENGTH * MUD_HALF_LENGTH) +
        (across * across) / (MUD_HALF_WIDTH * MUD_HALF_WIDTH);
      if (normalized <= 1) return true;
    }
    return false;
  }

  addMeshes(scene: THREE.Scene): void {
    const geometry = new THREE.CircleGeometry(1, 28);
    const material = new THREE.MeshStandardMaterial({
      color: 0x3d291a,
      roughness: 0.25,
      metalness: 0.03
    });
    for (const patch of this.patches) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.z = Math.atan2(patch.tangent.x, patch.tangent.z);
      mesh.scale.set(MUD_HALF_WIDTH, MUD_HALF_LENGTH, 1);
      mesh.position.copy(patch.center);
      mesh.position.y = 0.04;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
  }
}

export function createMudPatches(track: Track): MudField {
  const patches = MUD_PARAMETERS.map((t) => {
    const center = track.getPointAt(t);
    const tangent = track.getTangentAt(t);
    const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    return { center, tangent, side };
  });
  return new MudField(patches);
}
