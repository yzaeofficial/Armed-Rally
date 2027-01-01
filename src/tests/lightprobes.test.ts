import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  decodeBase64Float32,
  parseProbeGrid,
  sampleProbeCoefficients
} from "../render/LightProbes";

function encodeFloat32(values: Float32Array): string {
  const bytes = new Uint8Array(values.buffer);
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index]!);
  return btoa(binary);
}

function makeGrid(): { version: number; origin: number[]; cellSize: number; dims: number[]; coefficients: string } {
  const values = new Float32Array(8 * 27);
  for (let probe = 0; probe < 8; probe += 1) {
    for (let coefficient = 0; coefficient < 27; coefficient += 1) values[probe * 27 + coefficient] = probe;
  }
  return {
    version: 1,
    origin: [0, 0, 0],
    cellSize: 4,
    dims: [2, 2, 2],
    coefficients: encodeFloat32(values)
  };
}

describe("light probe grid", () => {
  it("decodes base64 Float32 coefficients", () => {
    const encoded = encodeFloat32(new Float32Array([1, 2.5, -3]));
    expect(Array.from(decodeBase64Float32(encoded))).toEqual([1, 2.5, -3]);
  });

  it("requires exactly 27 floats per probe", () => {
    expect(parseProbeGrid(makeGrid())).not.toBeNull();
    const invalid = makeGrid();
    invalid.coefficients = encodeFloat32(new Float32Array(27));
    expect(parseProbeGrid(invalid)).toBeNull();
  });

  it("interpolates all eight probes at the center of a cell", () => {
    const grid = parseProbeGrid(makeGrid());
    expect(grid).not.toBeNull();
    const sampled = sampleProbeCoefficients(grid!, new THREE.Vector3(2, 2, 2));
    expect(sampled[0]).toBeCloseTo(3.5);
    expect(sampled[26]).toBeCloseTo(3.5);
  });

  it("selects exact corner probes and clamps outside the grid", () => {
    const grid = parseProbeGrid(makeGrid());
    expect(grid).not.toBeNull();
    const origin = sampleProbeCoefficients(grid!, new THREE.Vector3(0, 0, 0));
    const corner = sampleProbeCoefficients(grid!, new THREE.Vector3(4, 4, 4));
    const outside = sampleProbeCoefficients(grid!, new THREE.Vector3(40, 40, 40));
    expect(origin[0]).toBe(0);
    expect(corner[0]).toBe(7);
    expect(outside[0]).toBe(7);
  });
});
