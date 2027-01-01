export const FIXED_STEP_SECONDS = 1 / 60;
export const MAX_FRAME_SECONDS = 0.1;
export const PULL_TORQUE_MAX = 1200;
export const FISHTAIL_TORQUE = 800;
export const DRIVE_FORCE = 4600;
export const BRAKE_FORCE = 2300;
export const MAX_SPEED_MPS = 26;
export const SHRED_SPEED_LIMIT_MPS = 9.7;

export const VEHICLE_TUNING = {
  fixedStep: FIXED_STEP_SECONDS,
  mass: 1150,
  chassisHalfExtents: { x: 0.8, y: 0.25, z: 1.7 },
  centerOfMassOffset: { x: 0, y: -0.15, z: 0 },
  wheelRadius: 0.4,
  wheelBase: 2.2,
  suspensionRestLength: 0.32,
  suspensionStiffness: 32,
  suspensionCompression: 5.5,
  suspensionRelaxation: 6.5,
  maxSuspensionTravel: 0.18,
  maxSuspensionForce: 18000,
  frictionSlip: 3.8,
  maxSteerLowSpeed: 20 * Math.PI / 180,
  maxSteerHighSpeed: 8 * Math.PI / 180,
  steerFadeSpeedMps: 25,
  steerSmoothingSeconds: 0.08,
  downforceCoefficient: 0.6,
  wheels: [
    { x: 0.85, y: -0.1, z: 1.1, label: "FL" },
    { x: -0.85, y: -0.1, z: 1.1, label: "FR" },
    { x: 0.85, y: -0.1, z: -1.1, label: "RL" },
    { x: -0.85, y: -0.1, z: -1.1, label: "RR" }
  ] as const
} as const;
