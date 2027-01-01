export type ControlType = "joystick" | "buttons" | "tilt";
export type QualityPreference = "auto" | "low" | "high";

export interface Settings {
  schemaVersion: 1;
  controlType: ControlType;
  leftHanded: boolean;
  manualThrottle: boolean;
  steerSensitivity: number;
  tiltNeutral: number;
  tiltInvert: boolean;
  vibration: boolean;
  qualityTier: QualityPreference;
  masterVolume: number;
  effectsVolume: number;
  exposure: number;
  ammoCounter: boolean;
  showDebug: boolean;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const STORAGE_KEY = "armedrally.settings.v1";
export const DEFAULT_SETTINGS: Settings = {
  schemaVersion: 1,
  controlType: "joystick",
  leftHanded: false,
  manualThrottle: false,
  steerSensitivity: 1,
  tiltNeutral: 0,
  tiltInvert: false,
  vibration: true,
  qualityTier: "auto",
  masterVolume: 80,
  effectsVolume: 100,
  exposure: 1,
  ammoCounter: false,
  showDebug: false
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function bounded(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : fallback;
}
function booleanValue(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function parseSettings(raw: string | null): Settings {
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return { ...DEFAULT_SETTINGS };
    const type = value.controlType;
    const quality = value.qualityTier;
    return {
      schemaVersion: 1,
      controlType: type === "joystick" || type === "buttons" || type === "tilt" ? type : DEFAULT_SETTINGS.controlType,
      leftHanded: booleanValue(value.leftHanded, DEFAULT_SETTINGS.leftHanded),
      manualThrottle: booleanValue(value.manualThrottle, DEFAULT_SETTINGS.manualThrottle),
      steerSensitivity: bounded(value.steerSensitivity, 0.5, 2, DEFAULT_SETTINGS.steerSensitivity),
      tiltNeutral: bounded(value.tiltNeutral, -90, 90, DEFAULT_SETTINGS.tiltNeutral),
      tiltInvert: booleanValue(value.tiltInvert, DEFAULT_SETTINGS.tiltInvert),
      vibration: booleanValue(value.vibration, DEFAULT_SETTINGS.vibration),
      qualityTier: quality === "auto" || quality === "low" || quality === "high" ? quality : DEFAULT_SETTINGS.qualityTier,
      masterVolume: bounded(value.masterVolume, 0, 100, DEFAULT_SETTINGS.masterVolume),
      effectsVolume: bounded(value.effectsVolume, 0, 100, DEFAULT_SETTINGS.effectsVolume),
      exposure: bounded(value.exposure, 0.7, 1.3, DEFAULT_SETTINGS.exposure),
      ammoCounter: booleanValue(value.ammoCounter, DEFAULT_SETTINGS.ammoCounter),
      showDebug: booleanValue(value.showDebug, DEFAULT_SETTINGS.showDebug)
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function browserStorage(): StorageLike | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export class SettingsStore {
  settings: Settings;
  private storage: StorageLike | null;

  constructor(initial: Settings = DEFAULT_SETTINGS, storage: StorageLike | null = browserStorage()) {
    this.settings = { ...initial };
    this.storage = storage;
  }

  update<K extends keyof Settings>(key: K, value: Settings[K]): void {
    Object.assign(this.settings, { [key]: value, schemaVersion: 1 });
    this.save();
  }

  replace(value: Settings): void {
    Object.assign(this.settings, value, { schemaVersion: 1 });
    this.save();
  }

  save(): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Some private browsing modes deny storage access; settings remain usable in memory.
      this.storage = null;
    }
  }
}

export function loadSettings(storage: StorageLike | null = browserStorage()): SettingsStore {
  let raw: string | null = null;
  try {
    raw = storage?.getItem(STORAGE_KEY) ?? null;
  } catch {
    storage = null;
  }
  return new SettingsStore(parseSettings(raw), storage);
}
