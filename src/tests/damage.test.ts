import { describe, expect, it } from "vitest";
import {
  createDamageState,
  onTireHit,
  tickTire,
  getWheelGrip,
  frontPullTorque,
  fishtailTorque,
  updateDamage,
  resetDamage,
  visualSagOffset
} from "../vehicle/Damage";

describe("tire damage", () => {
  it("sags for five seconds before becoming flat", () => {
    const state = createDamageState();
    expect(onTireHit(state, 0)).toBe(true);
    expect(state.tires[0]!.sagRemaining).toBe(5);
    expect(tickTire(state.tires[0]!, 4.8)).toBe(false);
    expect(state.tires[0]!.isFlat).toBe(false);
    expect(tickTire(state.tires[0]!, 0.2)).toBe(true);
    expect(state.tires[0]!.health).toBe(0);
    expect(state.tires[0]!.isFlat).toBe(true);
  });

  it("halves the remaining sag duration on a second hit", () => {
    const state = createDamageState();
    onTireHit(state, 1);
    tickTire(state.tires[1]!, 2);
    onTireHit(state, 1);
    expect(state.tires[1]!.sagRemaining).toBe(1.5);
    expect(state.tires[1]!.health).toBe(60);
  });

  it("uses the specified sag health and grip formulas", () => {
    const tire = createDamageState().tires[0]!;
    tire.sagRemaining = 2.5;
    tire.health = 50;
    expect(getWheelGrip(tire)).toBe(0.8);
    expect(visualSagOffset(tire)).toBeCloseTo(-0.06);
    tire.isFlat = true;
    tire.health = 0;
    expect(getWheelGrip(tire)).toBe(0.35);
    expect(visualSagOffset(tire)).toBe(-0.18);
    tire.isFlat = false;
    tire.sagRemaining = 0;
    expect(getWheelGrip(tire)).toBe(1);
  });

  it("pulls left with a left front tire and right with a right front tire", () => {
    const state = createDamageState();
    const left = state.tires[0]!;
    left.sagRemaining = 1;
    left.health = 0;
    const right = state.tires[1]!;
    right.sagRemaining = 1;
    right.health = 0;
    expect(frontPullTorque(0, left, 0)).toBeGreaterThan(0);
    expect(frontPullTorque(1, right, 0)).toBeLessThan(0);
  });

  it("increases front pull under braking", () => {
    const tire = createDamageState().tires[0]!;
    tire.sagRemaining = 1;
    tire.health = 50;
    const coast = frontPullTorque(0, tire, 0);
    const braking = frontPullTorque(0, tire, 1);
    expect(braking).toBeCloseTo(coast * 1.5);
  });

  it("does not fishtail below 11 m/s and is throttle-dependent above it", () => {
    const state = createDamageState();
    state.tires[2]!.isFlat = true;
    expect(fishtailTorque(state, 10.9, 0.2, 1)).toBe(0);
    const fullThrottle = fishtailTorque(state, 20, 0.1, 1);
    const coasting = fishtailTorque(state, 20, 0.1, 0);
    expect(Math.abs(fullThrottle)).toBeGreaterThan(0);
    expect(coasting).toBe(0);
    expect(Math.abs(fullThrottle)).toBeLessThanOrEqual(800);
  });

  it("adds heat when driving flat above 20 km/h and cools below it", () => {
    const state = createDamageState();
    state.tires[3]!.isFlat = true;
    updateDamage(state, 1, 6, 0);
    expect(state.heat).toBe(5);
    updateDamage(state, 1, 0, 1);
    expect(state.heat).toBe(3);
  });

  it("shreds at 100 heat and resets cleanly", () => {
    const state = createDamageState();
    state.tires[2]!.isFlat = true;
    const effect = updateDamage(state, 20, 6, 20);
    expect(state.heat).toBe(100);
    expect(state.shredded).toBe(true);
    expect(effect.newlyShredded).toBe(true);
    resetDamage(state);
    expect(state.heat).toBe(0);
    expect(state.shredded).toBe(false);
    expect(state.tires.every((tire) => !tire.isFlat && tire.health === 100)).toBe(true);
  });
});
