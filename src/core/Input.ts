import type { Settings } from "./Settings";

export interface InputState {
  steer: number;
  throttle: number;
  brake: number;
  handbrake: number;
}

const JOYSTICK_DEAD_ZONE = 0.08;
const JOYSTICK_CURVE = 1.3;
const STEER_RAMP_UP_SECONDS = 0.25;
const STEER_RAMP_DOWN_SECONDS = 0.15;
const TILT_DEAD_ZONE_DEGREES = 3;
const TILT_FULL_SCALE_DEGREES = 25;
const TILT_LAG_SECONDS = 0.1;


export function readKeyboardInput(keys: ReadonlySet<string>, manualThrottle: boolean): InputState {
  const left = keys.has("a") || keys.has("arrowleft");
  const right = keys.has("d") || keys.has("arrowright");
  const brake = keys.has("s") || keys.has("arrowdown") || keys.has("b");
  return {
    steer: Number(left) - Number(right),
    throttle: manualThrottle ? Number(keys.has("w") || keys.has("arrowup")) : (brake ? 0 : 1),
    brake: Number(brake),
    handbrake: Number(keys.has(" "))
  };
}

export function joystickSteer(raw: number): number {
  const x = Math.max(-1, Math.min(1, raw));
  const magnitude = Math.abs(x);
  if (magnitude <= JOYSTICK_DEAD_ZONE) return 0;
  const normalized = (magnitude - JOYSTICK_DEAD_ZONE) / (1 - JOYSTICK_DEAD_ZONE);
  return Math.sign(x) * Math.pow(normalized, JOYSTICK_CURVE);
}

export function rampSteer(current: number, target: number, dt: number): number {
  const duration = Math.abs(target) > Math.abs(current) ? STEER_RAMP_UP_SECONDS : STEER_RAMP_DOWN_SECONDS;
  const amount = Math.min(1, Math.max(0, dt) / duration);
  return current + (target - current) * amount;
}

export function tiltSteer(gamma: number, neutral: number, sensitivity: number, invert: boolean): number {
  const delta = gamma - neutral;
  const magnitude = Math.abs(delta);
  if (magnitude <= TILT_DEAD_ZONE_DEGREES) return 0;
  const adjusted = Math.sign(delta) * (magnitude - TILT_DEAD_ZONE_DEGREES);
  const steer = Math.max(-1, Math.min(1, adjusted / (TILT_FULL_SCALE_DEGREES / sensitivity)));
  return invert ? -steer : steer;
}

export class TiltDelay {
  private readonly values = new Float64Array(16);
  private readonly times = new Float64Array(16);
  private cursor = 0;
  private count = 0;

  push(value: number, now: number): number {
    this.values[this.cursor] = value;
    this.times[this.cursor] = now;
    this.cursor = (this.cursor + 1) % this.values.length;
    this.count = Math.min(this.count + 1, this.values.length);
    const targetTime = now - TILT_LAG_SECONDS;
    for (let offset = 0; offset < this.count; offset += 1) {
      const index = (this.cursor - 1 - offset + this.values.length) % this.values.length;
      if (this.times[index] <= targetTime) return this.values[index];
    }
    return 0;
  }
}

export class InputManager {
  readonly current: InputState = { steer: 0, throttle: 1, brake: 0, handbrake: 0 };
  private readonly settings: Readonly<Settings>;
  private readonly root: Document;
  private readonly keys = new Set<string>();
  private readonly held = new Set<string>();
  private readonly pointerRoles = new Map<number, "joystick" | "brake" | "handbrake" | "throttle" | "left" | "right">();
  private joystickX = 0;
  private joystickStartX = 0;
  private joystickPointer: number | null = null;
  private steerTarget = 0;
  private gamma = 0;
  private elapsed = 0;
  private resetRequested = false;
  private debugRequested = false;
  private readonly tiltDelay = new TiltDelay();

  constructor(root: Document, settings: Readonly<Settings>) {
    this.root = root;
    this.settings = settings;
    root.addEventListener("keydown", this.onKeyDown);
    root.addEventListener("keyup", this.onKeyUp);
    root.addEventListener("pointerdown", this.onPointerDown);
    root.addEventListener("pointermove", this.onPointerMove);
    root.addEventListener("pointerup", this.onPointerUp);
    root.addEventListener("pointercancel", this.onPointerUp);
    window.addEventListener("deviceorientation", this.onOrientation);
    root.addEventListener("contextmenu", this.preventDefault);
  }

  private readonly preventDefault = (event: Event): void => event.preventDefault();
  private readonly onKeyDown = (event: KeyboardEvent): void => {
    this.keys.add(event.key.toLowerCase());
    if (event.key === "r" || event.key === "R") this.resetRequested = true;
    if (event.key === "F3") this.debugRequested = true;
    if (event.key === "Escape") window.dispatchEvent(new Event("armedrally:settings"));
  };
  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.key.toLowerCase());
  };
  private readonly onOrientation = (event: DeviceOrientationEvent): void => {
    if (typeof event.gamma === "number") this.gamma = event.gamma;
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    const target = event.target;
    if (target instanceof HTMLElement) {
      const id = target.id;
      const direct = id === "brake" ? "brake" : id === "handbrake" ? "handbrake" : id === "throttle" ? "throttle" : id === "steer-left" ? "left" : id === "steer-right" ? "right" : null;
      if (direct) {
        event.preventDefault();
        this.pointerRoles.set(event.pointerId, direct);
        this.held.add(direct);
        target.setPointerCapture?.(event.pointerId);
        return;
      }
    }
    if (this.settings.controlType !== "joystick" || this.joystickPointer !== null) return;
    if (target instanceof HTMLElement && target.closest("button, .hud-panel, .overlay, #notice, #debug")) return;
    const steeringHalf = this.settings.leftHanded
      ? event.clientX > window.innerWidth * 0.5
      : event.clientX < window.innerWidth * 0.5;
    if (!steeringHalf) return;
    const steerPad = this.root.getElementById("steer-pad");
    if (!(steerPad instanceof HTMLElement)) return;
    event.preventDefault();
    this.joystickPointer = event.pointerId;
    this.joystickStartX = event.clientX;
    this.joystickX = 0;
    this.pointerRoles.set(event.pointerId, "joystick");
    steerPad.style.position = "fixed";
    steerPad.style.left = `${event.clientX}px`;
    steerPad.style.top = `${event.clientY}px`;
    steerPad.style.transform = "translate(-50%, -50%)";
    steerPad.setPointerCapture?.(event.pointerId);
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (this.joystickPointer !== event.pointerId) return;
    this.joystickX = Math.max(-1, Math.min(1, (event.clientX - this.joystickStartX) / 60));
    const knob = this.root.getElementById("steer-knob");
    if (knob) knob.style.transform = `translateX(${this.joystickX * 38}px)`;
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    const role = this.pointerRoles.get(event.pointerId);
    if (role) {
      this.pointerRoles.delete(event.pointerId);
      if (role !== "joystick") this.held.delete(role);
    }
    if (this.joystickPointer === event.pointerId) {
      this.joystickPointer = null;
      this.joystickX = 0;
      const knob = this.root.getElementById("steer-knob");
      if (knob) knob.style.transform = "translateX(0px)";
      const steerPad = this.root.getElementById("steer-pad");
      if (steerPad instanceof HTMLElement) {
        steerPad.style.position = "";
        steerPad.style.left = "";
        steerPad.style.top = "";
        steerPad.style.transform = "";
      }
    }
  };

  update(dt: number, speedMps = 0): InputState {
    this.elapsed += dt;
    const left = this.held.has("left") || this.keys.has("a") || this.keys.has("arrowleft");
    const right = this.held.has("right") || this.keys.has("d") || this.keys.has("arrowright");
    const brake = this.held.has("brake") || this.keys.has("s") || this.keys.has("arrowdown") || this.keys.has("b");
    const handbrake = this.held.has("handbrake") || this.keys.has(" ");
    let target = Number(left) - Number(right);
    if (this.settings.controlType === "joystick") target = -joystickSteer(this.joystickX);
    if (this.settings.controlType === "tilt") target = this.tiltDelay.push(
      tiltSteer(this.gamma, this.settings.tiltNeutral, this.settings.steerSensitivity, this.settings.tiltInvert),
      this.elapsed
    );
    if (this.settings.controlType === "buttons" && speedMps < 8.333) target = Math.max(-1, Math.min(1, target * 1.3));
    this.steerTarget = target;
    this.current.steer = rampSteer(this.current.steer, this.steerTarget, dt);
    const assistedSteer = Math.max(-1, Math.min(1, this.current.steer));
    this.current.steer = assistedSteer;
    this.current.brake = brake ? 1 : 0;
    this.current.handbrake = handbrake ? 1 : 0;
    this.current.throttle = this.settings.manualThrottle
      ? (this.held.has("throttle") || this.keys.has("w") || this.keys.has("arrowup") ? 1 : 0)
      : (brake ? 0 : 1);
    return this.current;
  }

  consumeReset(): boolean {
    const requested = this.resetRequested;
    this.resetRequested = false;
    return requested;
  }

  consumeDebugToggle(): boolean {
    const requested = this.debugRequested;
    this.debugRequested = false;
    return requested;
  }

  dispose(): void {
    this.root.removeEventListener("keydown", this.onKeyDown);
    this.root.removeEventListener("keyup", this.onKeyUp);
    this.root.removeEventListener("pointerdown", this.onPointerDown);
    this.root.removeEventListener("pointermove", this.onPointerMove);
    this.root.removeEventListener("pointerup", this.onPointerUp);
    this.root.removeEventListener("pointercancel", this.onPointerUp);
    this.root.removeEventListener("contextmenu", this.preventDefault);
    window.removeEventListener("deviceorientation", this.onOrientation);
  }
}
