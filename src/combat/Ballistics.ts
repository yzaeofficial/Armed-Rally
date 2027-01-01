/**
 * Disabled combat interface.
 * This module deliberately does not create rays, choose targets, intersect
 * geometry, or apply damage.
 */
export type BallisticHitKind = "disabled";
export interface BallisticRequest {
  readonly shooterId: string;
  readonly targetId?: string;
}
export interface BallisticResult {
  readonly kind: BallisticHitKind;
  readonly hit: false;
  readonly targetId: null;
  readonly distanceMeters: 0;
}

export function resolveBallisticRound(_request: BallisticRequest): BallisticResult {
  return { kind: "disabled", hit: false, targetId: null, distanceMeters: 0 };
}

export function resolveBallistics(_requests: readonly BallisticRequest[]): BallisticResult[] {
  return [];
}
