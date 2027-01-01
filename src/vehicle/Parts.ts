import * as THREE from "three";

export interface PartDamageState {
  fuelPercent: number;
  fuelLeaks: number;
  engineHealth: number;
  radiatorTemperature: number;
  radiatorCutout: boolean;
  windshieldCracks: number;
  gunMountDisabled: true;
}

export type VehiclePart = "fuel" | "engine" | "radiator" | "windshield" | "none";

export interface PartUpdate {
  enginePower: number;
  engineStopped: boolean;
  visibilityFar: number;
  warnings: string[];
  fuelDrip: boolean;
  heavySmoke: boolean;
  lightSmoke: boolean;
}

export function createPartDamageState(): PartDamageState {
  return {
    fuelPercent: 100,
    fuelLeaks: 0,
    engineHealth: 100,
    radiatorTemperature: 0,
    radiatorCutout: false,
    windshieldCracks: 0,
    gunMountDisabled: true
  };
}

export function classifyPartHit(localPoint: THREE.Vector3): VehiclePart {
  const { x: _x, y, z } = localPoint;
  if (z < -0.8 && y < 0.9) return "fuel";
  if (z > 1.3 && y > 0.3 && y < 1.0) return "engine";
  if (z > 1.0 && z < 1.3 && y > 0.5 && y < 0.9) return "radiator";
  if (z > 0.2 && z < 0.9 && y > 1.1 && y < 1.5) return "windshield";
  return "none";
}

export function applyPartHit(state: PartDamageState, localPoint: THREE.Vector3): VehiclePart {
  const part = classifyPartHit(localPoint);
  switch (part) {
    case "fuel":
      state.fuelLeaks += 1;
      break;
    case "engine":
      state.engineHealth = Math.max(0, state.engineHealth - 25);
      break;
    case "radiator":
      state.radiatorTemperature += 40;
      if (state.radiatorTemperature > 90) state.radiatorCutout = true;
      break;
    case "windshield":
      state.windshieldCracks += 1;
      break;
    case "none":
      break;
  }
  return part;
}

export function updateParts(state: PartDamageState, dt: number, throttle: number, output?: PartUpdate): PartUpdate {
  const step = Math.max(0, dt);
  if (state.fuelLeaks > 0) state.fuelPercent = Math.max(0, state.fuelPercent - 0.5 * state.fuelLeaks * step);
  if (throttle > 0.3) state.radiatorTemperature += 8 * step;
  else state.radiatorTemperature = Math.max(0, state.radiatorTemperature - 4 * step);
  if (state.radiatorTemperature > 90) state.radiatorCutout = true;
  else if (state.radiatorTemperature < 70) state.radiatorCutout = false;

  let enginePower = 1;
  if (state.engineHealth <= 50) enginePower *= 0.7;
  if (state.radiatorTemperature > 60) enginePower *= 0.8;
  if (state.fuelPercent <= 0 || state.engineHealth <= 0 || state.radiatorCutout) enginePower = 0;

  const result = output ?? { enginePower: 1, engineStopped: false, visibilityFar: 60, warnings: [], fuelDrip: false, heavySmoke: false, lightSmoke: false };
  result.warnings.length = 0;
  if (state.fuelLeaks > 0) result.warnings.push("FUEL LEAK");
  if (state.engineHealth < 100) result.warnings.push("ENGINE");
  if (state.radiatorTemperature > 60) result.warnings.push("OVERHEAT");
  if (state.windshieldCracks > 0) result.warnings.push("WINDSHIELD");
  result.enginePower = enginePower;
  result.engineStopped = enginePower === 0;
  result.visibilityFar = Math.max(35, 60 - state.windshieldCracks * 10);
  result.fuelDrip = state.fuelLeaks > 0;
  result.heavySmoke = state.engineHealth === 0;
  result.lightSmoke = state.engineHealth > 0 && state.engineHealth <= 50;
  return result;
}

export function resetParts(state: PartDamageState): void {
  state.fuelPercent = 100;
  state.fuelLeaks = 0;
  state.engineHealth = 100;
  state.radiatorTemperature = 0;
  state.radiatorCutout = false;
  state.windshieldCracks = 0;
}
