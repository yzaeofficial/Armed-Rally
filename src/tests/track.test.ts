import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { Track } from "../world/Track";
import { createMudPatches } from "../world/Mud";
import { didCrossCheckpoint } from "../race/Race";

describe("Woods track geometry and checkpoint rules", () => {
  it("has a closed centerline", () => {
    const track = new Track();
    expect(track.isClosed()).toBe(true);
    expect(track.getPointAt(0).distanceTo(track.getPointAt(1))).toBeLessThan(0.001);
  });

  it("defines eight checkpoints in increasing arc-length order", () => {
    const track = new Track();
    expect(track.checkpoints).toHaveLength(8);
    expect(track.checkpoints.map((checkpoint) => checkpoint.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(track.checkpoints.map((checkpoint) => checkpoint.t)).toEqual([0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875]);
  });

  it("accepts only negative-to-positive checkpoint plane crossings", () => {
    expect(didCrossCheckpoint(-0.1, 0.1)).toBe(true);
    expect(didCrossCheckpoint(0.1, -0.1)).toBe(false);
    expect(didCrossCheckpoint(-0.1, -0.01)).toBe(false);
    expect(didCrossCheckpoint(0, 0.1)).toBe(false);
  });

  it("recognizes a mud ellipse at its center and rejects a distant point", () => {
    const track = new Track();
    const mud = createMudPatches(track);
    expect(mud.patches).toHaveLength(4);
    const center = mud.patches[0]!.center;
    expect(mud.contains(center)).toBe(true);
    expect(mud.contains(new THREE.Vector3(120, 0, 120))).toBe(false);
  });

  it("measures distance to the centerline consistently", () => {
    const track = new Track();
    const point = track.getPointAt(0.25);
    expect(track.distanceToCenterline(point)).toBeLessThan(2);
    const offset = point.clone().add(new THREE.Vector3(0, 0, 12));
    expect(track.distanceToCenterline(offset)).toBeGreaterThan(5);
  });
});
