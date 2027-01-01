import { describe, expect, it } from "vitest";
import {
  joystickSteer,
  rampSteer,
  tiltSteer,
  TiltDelay,
  readKeyboardInput
} from "../core/Input";

describe("input mapping", () => {
  it("applies the joystick dead zone and response curve", () => {
    expect(joystickSteer(0)).toBe(0);
    expect(joystickSteer(0.08)).toBe(0);
    expect(joystickSteer(-0.08)).toBe(0);
    expect(joystickSteer(1)).toBe(1);
    expect(joystickSteer(-1)).toBe(-1);
    const expected = Math.pow((0.5 - 0.08) / 0.92, 1.3);
    expect(joystickSteer(0.5)).toBeCloseTo(expected);
  });

  it("ramps buttons up over 0.25 seconds and down over 0.15 seconds", () => {
    expect(rampSteer(0, 1, 0.25)).toBe(1);
    expect(rampSteer(0, -1, 0.25)).toBe(-1);
    expect(rampSteer(1, 0, 0.15)).toBe(0);
  });

  it("implements tilt dead zone, sensitivity, and inversion", () => {
    expect(tiltSteer(3, 0, 1, false)).toBe(0);
    expect(tiltSteer(28, 0, 1, false)).toBe(1);
    expect(tiltSteer(-28, 0, 1, false)).toBe(-1);
    expect(tiltSteer(28, 0, 1, true)).toBe(-1);
    expect(tiltSteer(15.5, 0, 2, false)).toBe(1);
  });

  it("uses a 0.1 second delay buffer for tilt signals", () => {
    const delay = new TiltDelay();
    expect(delay.push(0.2, 0)).toBe(0);
    expect(delay.push(0.4, 0.05)).toBe(0);
    expect(delay.push(0.6, 0.12)).toBe(0.2);
  });

  it("maps keyboard keys to racing inputs", () => {
    const keys = new Set(["a", "s", " "]);
    expect(readKeyboardInput(keys, false)).toEqual({ steer: 1, throttle: 0, brake: 1, handbrake: 1 });
    expect(readKeyboardInput(new Set(["arrowright", "w"]), true)).toEqual({
      steer: -1, throttle: 1, brake: 0, handbrake: 0
    });
  });
});
