import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import type { InputState } from "../core/Input";
import { createCarModel, type CarModelParts } from "./CarModel";
import type { QualityTier } from "../core/Quality";
import { createVehiclePhysics, disposeVehiclePhysics, type VehiclePhysics } from "../physics/Physics";
import { VEHICLE_TUNING, DRIVE_FORCE, BRAKE_FORCE, MAX_SPEED_MPS, SHRED_SPEED_LIMIT_MPS } from "../physics/Tuning";
import { createDamageState, updateDamage, getWheelGrip, resetDamage, onTireHit, type DamageState } from "./Damage";
import { createPartDamageState, updateParts, applyPartHit, resetParts, type PartDamageState, type PartUpdate, type VehiclePart } from "./Parts";

export interface VehicleOptions {
  id: string;
  position: THREE.Vector3;
  yaw: number;
  color: number;
  isPlayer: boolean;
}

const MAX_STEER_INPUT = 1;
const REAR_BRAKE_MULTIPLIER = 0.65;
const HANDBRAKE_MULTIPLIER = 1.4;
const MUD_ENGINE_MULTIPLIER = 0.7;
const MUD_GRIP_MULTIPLIER = 0.6;

export class Vehicle {
  readonly id: string;
  readonly isPlayer: boolean;
  readonly physics: VehiclePhysics;
  readonly model: CarModelParts["root"];
  readonly modelParts: CarModelParts;
  readonly damage: DamageState;
  readonly parts: PartDamageState;
  partStatus: PartUpdate;
  readonly lastInput: InputState = { steer: 0, throttle: 1, brake: 0, handbrake: 0 };
  private readonly world: RAPIER.World;
  private readonly scene: THREE.Scene;
  private readonly wheelMaterials: THREE.MeshStandardMaterial[];
  private previousPosition = new THREE.Vector3();
  private previousRotation = new THREE.Quaternion();
  private currentPosition = new THREE.Vector3();
  private currentRotation = new THREE.Quaternion();
  private smoothedSteer = 0;
  private cachedSpeed = 0;
  private readonly forceScratch = { x: 0, y: 0, z: 0 };
  private readonly torqueScratch = { x: 0, y: 0, z: 0 };
  private collisionDamageReadyAt = 0;
  readonly position = new THREE.Vector3();

  constructor(world: RAPIER.World, scene: THREE.Scene, options: VehicleOptions, tier: QualityTier = "low") {
    this.world = world;
    this.scene = scene;
    this.id = options.id;
    this.isPlayer = options.isPlayer;
    this.modelParts = createCarModel(options.color, tier);
    this.model = this.modelParts.root;
    this.scene.add(this.model);
    this.physics = createVehiclePhysics(world, options.position, options.yaw);
    this.damage = createDamageState();
    this.parts = createPartDamageState();
    this.partStatus = updateParts(this.parts, 0, 0);
    this.wheelMaterials = this.modelParts.tireMeshes.map(() => new THREE.MeshStandardMaterial({ color: 0x252629, roughness: 0.94 }));
    this.modelParts.tireMeshes.forEach((mesh, index) => { mesh.material = this.wheelMaterials[index]!; });
    this.syncFromPhysics();
    this.previousPosition.copy(this.currentPosition);
    this.previousRotation.copy(this.currentRotation);
  }

  getSpeed(): number {
    const velocity = this.physics.body.linvel();
    return Math.hypot(velocity.x, velocity.y, velocity.z);
  }

  getYaw(): number {
    const rotation = this.physics.body.rotation();
    const sinY = 2 * (rotation.w * rotation.y + rotation.x * rotation.z);
    const cosY = 1 - 2 * (rotation.y * rotation.y + rotation.z * rotation.z);
    return Math.atan2(sinY, cosY);
  }

  getForward(): THREE.Vector3 {
    return new THREE.Vector3(Math.sin(this.getYaw()), 0, Math.cos(this.getYaw()));
  }

  private syncFromPhysics(): void {
    const translation = this.physics.body.translation();
    const rotation = this.physics.body.rotation();
    this.currentPosition.set(translation.x, translation.y, translation.z);
    this.currentRotation.set(rotation.x, rotation.y, rotation.z, rotation.w);
    this.position.copy(this.currentPosition);
  }

  step(dt: number, input: InputState, elapsed: number, inMud: boolean): void {
    this.lastInput.steer = input.steer;
    this.lastInput.throttle = input.throttle;
    this.lastInput.brake = input.brake;
    this.lastInput.handbrake = input.handbrake;
    this.syncFromPhysics();
    const speed = this.getSpeed();
    this.cachedSpeed = speed;
    this.previousPosition.copy(this.currentPosition);
    this.previousRotation.copy(this.currentRotation);

    const damagedFrontSide = this.damage.tires[0]!.isFlat || this.damage.tires[0]!.health < 100
      ? 1
      : (this.damage.tires[1]!.isFlat || this.damage.tires[1]!.health < 100 ? -1 : 0);
    let steerTarget = Math.max(-MAX_STEER_INPUT, Math.min(MAX_STEER_INPUT, input.steer));
    if (damagedFrontSide !== 0 && steerTarget * damagedFrontSide < 0) steerTarget *= 0.6;
    const steerBlend = Math.min(1, dt / VEHICLE_TUNING.steerSmoothingSeconds);
    this.smoothedSteer += (steerTarget - this.smoothedSteer) * steerBlend;
    const speedRatio = Math.min(1, speed / VEHICLE_TUNING.steerFadeSpeedMps);
    const maxSteer = THREE.MathUtils.lerp(
      VEHICLE_TUNING.maxSteerLowSpeed,
      VEHICLE_TUNING.maxSteerHighSpeed,
      speedRatio
    );
    const steerAngle = this.smoothedSteer * maxSteer;
    const damageEffects = updateDamage(this.damage, dt, speed, elapsed, input.throttle, input.brake);
    this.partStatus = updateParts(this.parts, dt, input.throttle, this.partStatus);
    const engineLimit = this.damage.shredded ? SHRED_SPEED_LIMIT_MPS : MAX_SPEED_MPS;
    const engineForce = Math.min(DRIVE_FORCE, Math.max(0, (engineLimit - speed) * 180)) *
      input.throttle * this.partStatus.enginePower * (inMud ? MUD_ENGINE_MULTIPLIER : 1);
    const drive = speed < engineLimit ? Math.min(DRIVE_FORCE, engineForce) : 0;
    const brakeForce = input.brake * BRAKE_FORCE;
    const wheelController = this.physics.controller;

    for (let index = 0; index < 4; index += 1) {
      const grip = getWheelGrip(this.damage.tires[index]!) * (inMud ? MUD_GRIP_MULTIPLIER : 1);
      wheelController.setWheelFrictionSlip(index, VEHICLE_TUNING.frictionSlip * grip);
      wheelController.setWheelSideFrictionStiffness(index, grip);
      wheelController.setWheelSteering(index, index < 2 ? steerAngle : 0);
      wheelController.setWheelEngineForce(index, index >= 2 ? drive : 0);
      const baseBrake = index < 2 ? brakeForce : brakeForce * REAR_BRAKE_MULTIPLIER;
      const handbrakeForce = index >= 2 ? input.handbrake * BRAKE_FORCE * HANDBRAKE_MULTIPLIER : 0;
      wheelController.setWheelBrake(index, baseBrake + handbrakeForce);
      this.modelParts.wheels[index]!.position.y = 0.4 + (this.damage.tires[index]!.isFlat ? -0.18 :
        this.damage.tires[index]!.health < 100 ? -0.12 * (1 - this.damage.tires[index]!.health / 100) : 0);
      this.wheelMaterials[index]!.color.setHex(
        this.damage.tires[index]!.isFlat ? 0xb52f27 :
        this.damage.tires[index]!.health < 100 ? 0xb99824 : 0x252629
      );
    }

    // Tire damage forces are applied as chassis yaw torque, matching the specified sign convention.
    if (damageEffects.yawTorque !== 0 || damageEffects.fishtailTorque !== 0) {
      this.torqueScratch.x = 0;
      this.torqueScratch.y = damageEffects.yawTorque + damageEffects.fishtailTorque;
      this.torqueScratch.z = 0;
      this.physics.body.addTorque(this.torqueScratch, true);
    }
    const velocity = this.physics.body.linvel();
    const downforce = VEHICLE_TUNING.downforceCoefficient * speed * speed;
    this.forceScratch.x = 0;
    this.forceScratch.y = -downforce;
    this.forceScratch.z = 0;
    this.physics.body.addForce(this.forceScratch, true);
    const horizontalSpeed = Math.hypot(velocity.x, velocity.z);
    if (damageEffects.rimDrag > 0 && horizontalSpeed > 0.1) {
      this.forceScratch.x = -velocity.x / horizontalSpeed * damageEffects.rimDrag;
      this.forceScratch.y = 0;
      this.forceScratch.z = -velocity.z / horizontalSpeed * damageEffects.rimDrag;
      this.physics.body.addForce(this.forceScratch, true);
    }
  }

  syncForRace(): void {
    this.syncFromPhysics();
  }

  applyPartImpact(localPoint: THREE.Vector3): VehiclePart {
    return applyPartHit(this.parts, localPoint);
  }

  applyCollisionImpact(localPoint: THREE.Vector3, elapsedSeconds: number): VehiclePart {
    if (elapsedSeconds < this.collisionDamageReadyAt) return "none";
    this.collisionDamageReadyAt = elapsedSeconds + 1.2;
    return this.applyPartImpact(localPoint);
  }

  applyTireImpact(wheelIndex: number): boolean {
    return onTireHit(this.damage, wheelIndex);
  }

  interpolate(alpha: number): void {
    this.syncFromPhysics();
    this.model.position.copy(this.previousPosition).lerp(this.currentPosition, alpha);
    this.model.quaternion.copy(this.previousRotation).slerp(this.currentRotation, alpha);
    this.position.copy(this.model.position);
  }

  reset(position: THREE.Vector3, yaw: number): void {
    this.physics.body.setTranslation({ x: position.x, y: position.y, z: position.z }, true);
    this.physics.body.setRotation({
      x: 0,
      y: Math.sin(yaw * 0.5),
      z: 0,
      w: Math.cos(yaw * 0.5)
    }, true);
    this.physics.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.physics.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    resetDamage(this.damage);
    resetParts(this.parts);
    this.partStatus = updateParts(this.parts, 0, 0);
    this.smoothedSteer = 0;
    this.collisionDamageReadyAt = 0;
    for (let index = 0; index < 4; index += 1) {
      this.physics.controller.setWheelSteering(index, 0);
      this.physics.controller.setWheelEngineForce(index, 0);
      this.physics.controller.setWheelBrake(index, 0);
    }
    this.syncFromPhysics();
    this.previousPosition.copy(this.currentPosition);
    this.previousRotation.copy(this.currentRotation);
  }

  getCurrentSpeedForDebug(): number {
    return this.cachedSpeed;
  }

  dispose(): void {
    disposeVehiclePhysics(this.world, this.physics);
    this.scene.remove(this.model);
    this.model.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material.dispose();
      }
    });
    this.wheelMaterials.forEach((material) => material.dispose());
  }
}
