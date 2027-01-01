import * as THREE from "three";
import type { InputState } from "../core/Input";
import { VEHICLE_TUNING } from "../physics/Tuning";
import { Track } from "../world/Track";
import type { Vehicle } from "../vehicle/Vehicle";

const LOOKAHEAD_BASE_METERS = 7;
const LOOKAHEAD_SPEED_FACTOR = 0.25;
const TARGET_SPEED_ROAD_KMH = 70;
const TARGET_SPEED_MUD_KMH = 40;
const TRAFFIC_SLOWDOWN_METERS = 8;
const SAME_LANE_HALF_WIDTH = 2.5;
const FRONT_FLAT_SPEED_KMH = 45;
const SPEED_ERROR_GAIN = 0.6;
const MAX_INPUT = 1;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export class EnemyDriver {
  private readonly track: Track;
  private readonly speedOffsetKmh: number;
  private readonly targetPoint = new THREE.Vector3();
  private readonly output: InputState = { steer: 0, throttle: 0, brake: 0, handbrake: 0 };

  constructor(track: Track, speedOffsetSign: number) {
    this.track = track;
    this.speedOffsetKmh = speedOffsetSign < 0 ? -5 : 5;
  }

  update(
    vehicle: Vehicle,
    fleet: readonly Vehicle[],
    _dt: number,
    inMud = false
  ): InputState {
    const speed = vehicle.getSpeed();
    const yaw = vehicle.getYaw();
    const forwardX = Math.sin(yaw);
    const forwardZ = Math.cos(yaw);
    const lookAheadMeters = LOOKAHEAD_BASE_METERS + LOOKAHEAD_SPEED_FACTOR * speed;
    const target = this.track.getLookAhead(vehicle.position, lookAheadMeters, this.targetPoint);
    const toTargetX = target.x - vehicle.position.x;
    const toTargetZ = target.z - vehicle.position.z;
    const length = Math.max(0.001, Math.hypot(toTargetX, toTargetZ));
    const directionX = toTargetX / length;
    const directionZ = toTargetZ / length;
    const dot = clamp(forwardX * directionX + forwardZ * directionZ, -1, 1);
    const cross = forwardZ * directionX - forwardX * directionZ;
    const alpha = Math.atan2(cross, dot);
    const maxSteer = THREE.MathUtils.lerp(
      VEHICLE_TUNING.maxSteerLowSpeed,
      VEHICLE_TUNING.maxSteerHighSpeed,
      clamp(speed / VEHICLE_TUNING.steerFadeSpeedMps, 0, 1)
    );
    const steer = clamp(
      Math.atan(2 * VEHICLE_TUNING.wheelBase * Math.sin(alpha) / lookAheadMeters) / maxSteer,
      -MAX_INPUT,
      MAX_INPUT
    );

    const sideX = forwardZ;
    const sideZ = -forwardX;
    let trafficAhead = false;
    for (const other of fleet) {
      if (other === vehicle) continue;
      const dx = other.position.x - vehicle.position.x;
      const dz = other.position.z - vehicle.position.z;
      const longitudinal = dx * forwardX + dz * forwardZ;
      const lateral = Math.abs(dx * sideX + dz * sideZ);
      if (longitudinal > 0 && longitudinal < TRAFFIC_SLOWDOWN_METERS && lateral < SAME_LANE_HALF_WIDTH) {
        trafficAhead = true;
        break;
      }
    }

    const frontFlat = vehicle.damage.tires[0]!.isFlat || vehicle.damage.tires[1]!.isFlat;
    let targetSpeedKmh = inMud ? TARGET_SPEED_MUD_KMH : TARGET_SPEED_ROAD_KMH;
    targetSpeedKmh += this.speedOffsetKmh;
    if (trafficAhead) targetSpeedKmh *= 0.5;
    if (frontFlat) targetSpeedKmh = Math.min(targetSpeedKmh, FRONT_FLAT_SPEED_KMH);
    const speedError = targetSpeedKmh / 3.6 - speed;
    const throttle = clamp(speedError * SPEED_ERROR_GAIN, 0, 1);
    const brake = speedError < -1.5 ? clamp(-speedError * SPEED_ERROR_GAIN, 0, 1) : 0;
    const counterSteer = frontFlat ? -0.4 * Math.sign(vehicle.damage.tires[0]!.isFlat ? 1 : -1) : 0;
    this.output.steer = clamp(steer + counterSteer, -1, 1);
    this.output.throttle = throttle;
    this.output.brake = brake;
    this.output.handbrake = 0;
    return this.output;
  }
}
