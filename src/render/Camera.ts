import * as THREE from "three";

const CAMERA_BACK = 9;
const CAMERA_UP = 4;
const LOOK_AHEAD = 4;
const LOOK_UP = 1;
const POSITION_TAU = 0.15;
const TARGET_TAU = 0.1;
const SHAKE_SECONDS = 0.2;

export class ChaseCamera {
  private readonly camera: THREE.PerspectiveCamera;
  private readonly desiredPosition = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private shakeRemaining = 0;
  private shakeStrength = 0;

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
  }

  hitShake(strength = 0.05): void {
    this.shakeStrength = Math.max(this.shakeStrength, strength);
    this.shakeRemaining = SHAKE_SECONDS;
  }

  follow(vehicle: THREE.Object3D, dt: number): void {
    vehicle.getWorldDirection(this.forward);
    this.forward.normalize();
    this.desiredPosition.copy(vehicle.position).addScaledVector(this.forward, -CAMERA_BACK).addScaledVector(this.up, CAMERA_UP);
    this.target.copy(vehicle.position).addScaledVector(this.forward, LOOK_AHEAD).addScaledVector(this.up, LOOK_UP);
    const positionBlend = 1 - Math.exp(-Math.max(0, dt) / POSITION_TAU);
    const targetBlend = 1 - Math.exp(-Math.max(0, dt) / TARGET_TAU);
    this.camera.position.lerp(this.desiredPosition, positionBlend);
    if (this.shakeRemaining > 0) {
      this.shakeRemaining = Math.max(0, this.shakeRemaining - dt);
      const factor = this.shakeRemaining / SHAKE_SECONDS;
      this.camera.position.x += Math.sin(this.shakeRemaining * 75) * this.shakeStrength * factor;
    } else {
      this.shakeStrength = 0;
    }
    const currentTarget = this.camera.userData.lookTarget instanceof THREE.Vector3
      ? this.camera.userData.lookTarget as THREE.Vector3
      : (this.camera.userData.lookTarget = this.target.clone()) as THREE.Vector3;
    currentTarget.lerp(this.target, targetBlend);
    this.camera.lookAt(currentTarget);
  }
}
