import { describe, expect, it } from "vitest";
import { createGunnerController, updateGunner, resetGunner } from "../combat/Gunner";
import { resolveBallisticRound, resolveBallistics } from "../combat/Ballistics";
import { CombatEffectPool, emitCombatEffect } from "../combat/Effects";

describe("combat compatibility stubs", () => {
  it("reports disabled and never creates autonomous combat state", () => {
    const controller = createGunnerController();
    expect(controller.status).toBe("DISABLED");
    expect(updateGunner(controller, 1 / 60)).toEqual({
      status: "DISABLED",
      targetId: null,
      distanceMeters: 0,
      roundsFired: 0
    });
    resetGunner(controller);
    expect(controller.update(1)).toEqual({
      status: "DISABLED",
      targetId: null,
      distanceMeters: 0,
      roundsFired: 0
    });
  });

  it("does not resolve ballistic requests", () => {
    expect(resolveBallisticRound({ shooterId: "player", targetId: "rival" })).toEqual({
      kind: "disabled",
      hit: false,
      targetId: null,
      distanceMeters: 0
    });
    expect(resolveBallistics([{ shooterId: "player" }])).toEqual([]);
  });

  it("does not allocate or emit combat effects", () => {
    const pool = new CombatEffectPool();
    expect(() => pool.emit({ kind: "disabled" })).not.toThrow();
    expect(() => pool.update(1 / 60)).not.toThrow();
    expect(() => emitCombatEffect({ kind: "disabled" })).not.toThrow();
    pool.clear();
    pool.dispose();
  });
});
