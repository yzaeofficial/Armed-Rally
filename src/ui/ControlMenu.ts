import type { Settings, SettingsStore } from "../core/Settings";

type TiltPermissionEvent = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

export class SettingsMenu {
  onResume: (() => void) | null = null;
  onPause: (() => void) | null = null;
  openButton: HTMLElement | null = null;
  private readonly document: Document;
  private readonly store: SettingsStore;
  private readonly content: HTMLElement | null;
  private readonly panel: HTMLElement | null;
  private gamma = 0;
  private bound = false;
  private readonly onOpenRequested = (): void => this.open();
  private readonly onOrientation = (event: DeviceOrientationEvent): void => {
    if (typeof event.gamma === "number") this.gamma = event.gamma;
  };

  constructor(documentRef: Document, store: SettingsStore) {
    this.document = documentRef;
    this.store = store;
    this.content = documentRef.getElementById("settings-content");
    this.panel = documentRef.getElementById("settings");
  }

  private label(text: string, control: HTMLElement): HTMLLabelElement {
    const label = this.document.createElement("label");
    label.style.display = "flex";
    label.style.alignItems = "center";
    label.style.justifyContent = "space-between";
    label.style.gap = "12px";
    label.style.padding = "7px 0";
    label.style.textAlign = "left";
    label.append(text, control);
    return label;
  }

  private select<K extends "controlType" | "qualityTier">(
    title: string,
    key: K,
    values: readonly Settings[K][]
  ): void {
    if (!this.content) return;
    const input = this.document.createElement("select");
    input.style.minHeight = "38px";
    for (const value of values) {
      const option = this.document.createElement("option");
      option.value = String(value);
      option.textContent = String(value).toUpperCase();
      input.append(option);
    }
    input.value = String(this.store.settings[key]);
    input.addEventListener("change", () => {
      this.store.update(key, input.value as Settings[K]);
      if (key === "controlType") this.syncControlLayout();
      if (key === "qualityTier") window.dispatchEvent(new CustomEvent("armedrally:quality", { detail: input.value }));
    });
    this.content.append(this.label(title, input));
  }

  private checkbox(title: string, key: keyof Settings): void {
    if (!this.content) return;
    const input = this.document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(this.store.settings[key]);
    input.addEventListener("change", () => {
      if (key === "leftHanded" || key === "manualThrottle" || key === "tiltInvert" ||
          key === "vibration" || key === "ammoCounter" || key === "showDebug") {
        this.store.update(key, input.checked);
        if (key === "leftHanded" || key === "manualThrottle") this.syncControlLayout();
      }
    });
    this.content.append(this.label(title, input));
  }

  private range(title: string, key: "steerSensitivity" | "masterVolume" | "effectsVolume" | "exposure"): void {
    if (!this.content) return;
    const input = this.document.createElement("input");
    input.type = "range";
    input.style.width = "46%";
    const ranges = {
      steerSensitivity: [0.5, 2, 0.1],
      masterVolume: [0, 100, 1],
      effectsVolume: [0, 100, 1],
      exposure: [0.7, 1.3, 0.05]
    } as const;
    const [min, max, step] = ranges[key];
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(this.store.settings[key]);
    const value = this.document.createElement("span");
    value.textContent = input.value;
    input.addEventListener("input", () => {
      const next = Number(input.value);
      value.textContent = input.value;
      this.store.update(key, next);
      if (key === "exposure") window.dispatchEvent(new CustomEvent("armedrally:exposure", { detail: next }));
    });
    const wrapper = this.document.createElement("span");
    wrapper.append(input, value);
    this.content.append(this.label(title, wrapper));
  }

  private action(title: string, callback: () => void): HTMLButtonElement {
    const button = this.document.createElement("button");
    button.type = "button";
    button.textContent = title;
    button.style.minHeight = "44px";
    button.style.margin = "4px";
    button.style.padding = "8px 12px";
    button.addEventListener("click", callback);
    return button;
  }

  private open(): void {
    if (!this.panel) return;
    this.panel.hidden = false;
    this.onPause?.();
  }

  private syncControlLayout(): void {
    const pad = this.document.getElementById("steer-pad");
    const buttons = this.document.getElementById("button-steering");
    const controls = this.document.getElementById("touch-controls");
    const joystick = this.store.settings.controlType === "joystick";
    if (pad) pad.hidden = !joystick;
    if (buttons) buttons.hidden = joystick;
    const throttle = this.document.getElementById("throttle");
    if (throttle) throttle.hidden = !this.store.settings.manualThrottle;
    if (controls) controls.style.flexDirection = this.store.settings.leftHanded ? "row-reverse" : "row";
  }

  private close(): void {
    if (!this.panel) return;
    this.panel.hidden = true;
    this.onResume?.();
  }

  bind(): void {
    if (this.bound) return;
    this.bound = true;
    window.addEventListener("deviceorientation", this.onOrientation);
    window.addEventListener("armedrally:settings", this.onOpenRequested);
    this.select("Steering", "controlType", ["joystick", "buttons", "tilt"]);
    this.checkbox("Left-handed layout", "leftHanded");
    this.checkbox("Manual throttle", "manualThrottle");
    this.range("Steering sensitivity", "steerSensitivity");
    this.checkbox("Invert tilt", "tiltInvert");
    this.checkbox("Vibration", "vibration");
    this.select("Quality", "qualityTier", ["auto", "low", "high"]);
    this.range("Master volume", "masterVolume");
    this.range("Effects volume", "effectsVolume");
    this.range("Exposure", "exposure");
    this.checkbox("Ammo counter preference (combat disabled)", "ammoCounter");
    this.checkbox("Show debug overlay", "showDebug");
    this.syncControlLayout();

    this.content?.append(
      this.action("CALIBRATE TILT", () => this.store.update("tiltNeutral", this.gamma)),
      this.action("ENABLE TILT", () => {
        if (typeof DeviceOrientationEvent === "undefined") {
          window.dispatchEvent(new CustomEvent("armedrally:notice", { detail: "Tilt sensor is not available in this browser." }));
          return;
        }
        const eventType = DeviceOrientationEvent as TiltPermissionEvent;
        if (typeof eventType.requestPermission === "function") {
          void eventType.requestPermission().then((result) => {
            const message = result === "granted" ? "Tilt enabled." : "Tilt permission denied. Use joystick controls.";
            window.dispatchEvent(new CustomEvent("armedrally:notice", { detail: message }));
          }).catch(() => {
            window.dispatchEvent(new CustomEvent("armedrally:notice", { detail: "Tilt permission unavailable. Use joystick controls." }));
          });
        } else {
          window.dispatchEvent(new CustomEvent("armedrally:notice", { detail: "Tilt sensor requested. Calibrate before driving." }));
        }
      }),
      this.action("RESTART RACE", () => {
        window.dispatchEvent(new Event("armedrally:restart"));
        this.close();
      })
    );
    this.document.getElementById("close-settings")?.addEventListener("click", () => this.close());
    this.openButton?.addEventListener("click", () => this.open());
  }

  dispose(): void {
    window.removeEventListener("deviceorientation", this.onOrientation);
    window.removeEventListener("armedrally:settings", this.onOpenRequested);
  }
}
