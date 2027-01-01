/**
 * Combat is intentionally disabled in this build.
 * Keep these typed interfaces so vehicle, HUD, and tests can compile without
 * implementing target selection, aiming, or firing behavior.
 */
export type GunnerStatus = "DISABLED";
export interface GunnerSnapshot {
  status: GunnerStatus;
  targetId: null;
  distanceMeters: 0;
  roundsFired: 0;
}

export interface GunnerController {
  readonly status: GunnerStatus;
  update(_dt: number): GunnerSnapshot;
  reset(): void;
}

export function createGunnerController(): GunnerController {
  return {
    status: "DISABLED",
    update: (_dt: number): GunnerSnapshot => ({
      status: "DISABLED",
      targetId: null,
      distanceMeters: 0,
      roundsFired: 0
    }),
    reset: (): void => undefined
  };
}

export function updateGunner(_controller: GunnerController, _dt: number): GunnerSnapshot {
  return {
    status: "DISABLED",
    targetId: null,
    distanceMeters: 0,
    roundsFired: 0
  };
}

export function resetGunner(_controller: GunnerController): void {
  // No autonomous combat state exists in this build.
}
