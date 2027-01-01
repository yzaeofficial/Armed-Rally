/**
 * No combat effects are emitted in this build.
 * Racing-only dust and mud effects are kept outside this module.
 */
export interface CombatEffectEvent {
  readonly kind: "disabled";
  readonly position?: readonly [number, number, number];
}

export class CombatEffectPool {
  emit(_event: CombatEffectEvent): void {
    // Intentionally inert: no muzzle flashes, tracers, impact effects, or decals.
  }

  update(_dt: number): void {
    // Intentionally inert.
  }

  clear(): void {
    // No pooled combat resources are allocated.
  }

  dispose(): void {
    this.clear();
  }
}

export function emitCombatEffect(_event: CombatEffectEvent): void {
  // Intentionally inert.
}
