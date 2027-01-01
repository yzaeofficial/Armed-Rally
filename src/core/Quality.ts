import type { QualityPreference } from "./Settings";

export type QualityTier = "low" | "high";
const HIGH_FRAME_BUDGET_MS = 22;
const HIGH_OVER_BUDGET_SECONDS = 3;

export function resolveQualityTier(preference: QualityPreference, deviceMemory?: number): QualityTier {
  if (preference === "low" || preference === "high") return preference;
  const memory = deviceMemory ?? (typeof navigator !== "undefined"
    ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
    : undefined);
  return typeof memory === "number" && memory >= 4 ? "high" : "low";
}

export class QualityMonitor {
  private overBudgetSeconds = 0;
  shouldDrop = false;

  update(frameMs: number, dt: number): void {
    if (frameMs > HIGH_FRAME_BUDGET_MS) this.overBudgetSeconds += Math.max(0, dt);
    else this.overBudgetSeconds = Math.max(0, this.overBudgetSeconds - dt * 0.5);
    if (this.overBudgetSeconds >= HIGH_OVER_BUDGET_SECONDS) this.shouldDrop = true;
  }

  reset(): void {
    this.overBudgetSeconds = 0;
    this.shouldDrop = false;
  }
}
