import RAPIER from "@dimforge/rapier3d-compat";
import { VEHICLE_TUNING } from "./Tuning";

export interface VehiclePhysics {
  body: RAPIER.RigidBody;
  collider: RAPIER.Collider;
  controller: RAPIER.DynamicRayCastVehicleController;
}

export interface TerrainHeightfield {
  heights: Float32Array;
  sampleCount: number;
  size: number;
}

const GRAVITY = { x: 0, y: -9.81, z: 0 };
const GROUND_HALF_EXTENTS = { x: 130, y: 0.2, z: 130 };

export async function createPhysicsWorld(terrain?: TerrainHeightfield): Promise<RAPIER.World> {
  await RAPIER.init();
  const world = new RAPIER.World(GRAVITY);
  world.timestep = VEHICLE_TUNING.fixedStep;
  world.integrationParameters.numSolverIterations = 8;

  const groundBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  if (terrain && terrain.heights.length === terrain.sampleCount * terrain.sampleCount) {
    const heightfield = RAPIER.ColliderDesc.heightfield(
      terrain.sampleCount,
      terrain.sampleCount,
      terrain.heights,
      { x: terrain.size, y: 1, z: terrain.size }
    );
    heightfield.setFriction(1.1);
    world.createCollider(heightfield, groundBody);
  } else {
    const ground = RAPIER.ColliderDesc.cuboid(
      GROUND_HALF_EXTENTS.x,
      GROUND_HALF_EXTENTS.y,
      GROUND_HALF_EXTENTS.z
    ).setTranslation(0, -GROUND_HALF_EXTENTS.y, 0);
    ground.setFriction(1.1);
    world.createCollider(ground, groundBody);
  }
  return world;
}

export function createVehiclePhysics(
  world: RAPIER.World,
  position: { x: number; y: number; z: number },
  yaw: number
): VehiclePhysics {
  const half = VEHICLE_TUNING.chassisHalfExtents;
  const body = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z)
      .setRotation({
        x: 0,
        y: Math.sin(yaw * 0.5),
        z: 0,
        w: Math.cos(yaw * 0.5)
      })
      .setLinearDamping(0.025)
      .setAngularDamping(0.75)
      .setCanSleep(false)
  );
  const colliderDesc = RAPIER.ColliderDesc.cuboid(half.x, half.y, half.z)
    .setTranslation(0, 0.42, 0)
    .setMass(VEHICLE_TUNING.mass)
    .setFriction(0.9)
    .setRestitution(0.05);
  const collider = world.createCollider(colliderDesc, body);

  const controller = world.createVehicleController(body);
  controller.setIndexForwardAxis = 2;
  controller.indexUpAxis = 1;
  const wheels = VEHICLE_TUNING.wheels;
  for (let index = 0; index < wheels.length; index += 1) {
    const wheel = wheels[index]!;
    controller.addWheel(
      { x: wheel.x, y: wheel.y, z: wheel.z },
      { x: 0, y: -1, z: 0 },
      { x: 1, y: 0, z: 0 },
      VEHICLE_TUNING.suspensionRestLength,
      VEHICLE_TUNING.wheelRadius
    );
    controller.setWheelSuspensionStiffness(index, VEHICLE_TUNING.suspensionStiffness);
    controller.setWheelSuspensionCompression(index, VEHICLE_TUNING.suspensionCompression);
    controller.setWheelSuspensionRelaxation(index, VEHICLE_TUNING.suspensionRelaxation);
    controller.setWheelMaxSuspensionTravel(index, VEHICLE_TUNING.maxSuspensionTravel);
    controller.setWheelMaxSuspensionForce(index, VEHICLE_TUNING.maxSuspensionForce);
    controller.setWheelFrictionSlip(index, VEHICLE_TUNING.frictionSlip);
    controller.setWheelSideFrictionStiffness(index, 1);
  }
  return { body, collider, controller };
}

export function stepPhysics(
  world: RAPIER.World,
  fleet: readonly VehiclePhysics[],
  dt: number
): void {
  for (const vehicle of fleet) {
    vehicle.controller.updateVehicle(dt, RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC);
  }
  world.step();
}

export function disposeVehiclePhysics(world: RAPIER.World, vehicle: VehiclePhysics): void {
  vehicle.controller.free();
  world.removeRigidBody(vehicle.body);
}
