import * as THREE from "three";

const CHECKPOINT_COUNT = 8;
const TRACK_CONTROL_POINTS: ReadonlyArray<readonly [number, number]> = [
  [0, -66], [27, -62], [52, -48], [67, -22],
  [70, 8], [57, 36], [34, 58], [4, 67],
  [-28, 62], [-54, 45], [-68, 18], [-67, -12],
  [-53, -39], [-30, -58], [-13, -68], [-4, -69]
];

export interface TrackSpawn {
  position: THREE.Vector3;
  yaw: number;
}
export interface TrackCheckpoint {
  index: number;
  t: number;
  position: THREE.Vector3;
  tangent: THREE.Vector3;
}

export class Track {
  readonly curve: THREE.CatmullRomCurve3;
  readonly length: number;
  readonly checkpoints: TrackCheckpoint[];
  private readonly queryScratch = new THREE.Vector3();

  constructor() {
    const points = TRACK_CONTROL_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z));
    this.curve = new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.18);
    this.length = this.curve.getLength();
    this.checkpoints = Array.from({ length: CHECKPOINT_COUNT }, (_, index) => {
      const t = index / CHECKPOINT_COUNT;
      return {
        index,
        t,
        position: this.getPointAt(t),
        tangent: this.getTangentAt(t)
      };
    });
  }

  getPointAt(t: number, target?: THREE.Vector3): THREE.Vector3 {
    return this.curve.getPointAt(((t % 1) + 1) % 1, target);
  }

  getTangentAt(t: number, target?: THREE.Vector3): THREE.Vector3 {
    return this.curve.getTangentAt(((t % 1) + 1) % 1, target).normalize();
  }

  getSpawn(slot: number): TrackSpawn {
    const point = this.getPointAt(0);
    const tangent = this.getTangentAt(0);
    const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    const row = Math.floor(slot / 2);
    const lane = slot % 2 === 0 ? 1 : -1;
    const position = point.clone()
      .addScaledVector(tangent, -(5 + row * 5))
      .addScaledVector(side, lane * 2);
    return { position, yaw: Math.atan2(tangent.x, tangent.z) };
  }

  distanceToCenterline(position: THREE.Vector3): number {
    let minimum = Number.POSITIVE_INFINITY;
    for (let index = 0; index < 96; index += 1) {
      const sample = this.curve.getPointAt(index / 96, this.queryScratch);
      const dx = sample.x - position.x;
      const dz = sample.z - position.z;
      const distance = dx * dx + dz * dz;
      if (distance < minimum) minimum = distance;
    }
    return Math.sqrt(minimum);
  }

  closestParameter(position: THREE.Vector3): number {
    let bestT = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let index = 0; index < 128; index += 1) {
      const t = index / 128;
      const point = this.curve.getPointAt(t, this.queryScratch);
      const dx = point.x - position.x;
      const dz = point.z - position.z;
      const distance = dx * dx + dz * dz;
      if (distance < bestDistance) {
        bestDistance = distance;
        bestT = t;
      }
    }
    return bestT;
  }

  getPointAtDistance(distance: number): THREE.Vector3 {
    return this.getPointAt(distance / this.length);
  }

  getLookAhead(position: THREE.Vector3, lookAheadMeters: number, target?: THREE.Vector3): THREE.Vector3 {
    const t = this.closestParameter(position);
    return this.getPointAt(t + lookAheadMeters / this.length, target);
  }

  isClosed(tolerance = 1): boolean {
    return this.getPointAt(0).distanceTo(this.getPointAt(1)) <= tolerance;
  }
}
