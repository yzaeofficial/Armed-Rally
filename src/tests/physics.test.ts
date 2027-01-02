import { describe, expect, it } from "vitest";
import { validateTerrainHeightfield } from "../physics/Physics";
import { validateTreeTrunks } from "../world/Trees";

describe("Rapier terrain heightfield validation", () => {
  it("converts 131 by 131 vertex samples into 130 by 130 cells", () => {
    const terrain = {
      heights: new Float32Array(131 * 131),
      sampleCount: 131,
      size: 260
    };

    expect(validateTerrainHeightfield(terrain)).toEqual({ rows: 130, columns: 130 });
  });

  it("rejects a buffer whose size does not match the vertex grid", () => {
    expect(() => validateTerrainHeightfield({
      heights: new Float32Array(131 * 130),
      sampleCount: 131,
      size: 260
    })).toThrow(/expected 17161 samples/);
  });

  it("rejects non-finite terrain heights before calling into WASM", () => {
    const heights = new Float32Array(4);
    heights[2] = Number.NaN;

    expect(() => validateTerrainHeightfield({
      heights,
      sampleCount: 2,
      size: 260
    })).toThrow(/sample 2 is not finite/);
  });

  it("rejects non-finite or non-positive tree collider values before Rapier construction", () => {
    expect(() => validateTreeTrunks([{
      x: 0,
      y: Number.NaN,
      z: 0,
      radius: 0.4,
      height: 3.5
    }])).toThrow(/Invalid tree collider data/);

    expect(() => validateTreeTrunks([{
      x: 0,
      y: 0,
      z: 0,
      radius: 0,
      height: 3.5
    }])).toThrow(/Invalid tree collider data/);
  });

  it("rejects invalid terrain dimensions and scale", () => {
    expect(() => validateTerrainHeightfield({
      heights: new Float32Array(1),
      sampleCount: 1,
      size: 260
    })).toThrow(/sampleCount/);

    expect(() => validateTerrainHeightfield({
      heights: new Float32Array(4),
      sampleCount: 2,
      size: Number.POSITIVE_INFINITY
    })).toThrow(/terrain size/);
  });
});
