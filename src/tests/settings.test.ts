import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  STORAGE_KEY,
  SettingsStore,
  loadSettings,
  parseSettings,
  type StorageLike
} from "../core/Settings";

class MemoryStorage implements StorageLike {
  readonly values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
}

class FailingStorage implements StorageLike {
  getItem(): string | null { throw new Error("storage blocked"); }
  setItem(): void { throw new Error("storage blocked"); }
}

describe("settings persistence", () => {
  it("uses the specified defaults", () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS.controlType).toBe("joystick");
    expect(DEFAULT_SETTINGS.qualityTier).toBe("auto");
    expect(DEFAULT_SETTINGS.masterVolume).toBe(80);
  });

  it("falls back invalid and out-of-range values to defaults", () => {
    const parsed = parseSettings(JSON.stringify({
      controlType: "gamepad",
      steerSensitivity: 9,
      masterVolume: -10,
      exposure: 2,
      vibration: "yes"
    }));
    expect(parsed.controlType).toBe(DEFAULT_SETTINGS.controlType);
    expect(parsed.steerSensitivity).toBe(DEFAULT_SETTINGS.steerSensitivity);
    expect(parsed.masterVolume).toBe(DEFAULT_SETTINGS.masterVolume);
    expect(parsed.exposure).toBe(DEFAULT_SETTINGS.exposure);
    expect(parsed.vibration).toBe(DEFAULT_SETTINGS.vibration);
  });

  it("migrates a record without schemaVersion", () => {
    const parsed = parseSettings(JSON.stringify({ controlType: "buttons", leftHanded: true }));
    expect(parsed.schemaVersion).toBe(1);
    expect(parsed.controlType).toBe("buttons");
    expect(parsed.leftHanded).toBe(true);
  });

  it("persists changes using the versioned key", () => {
    const storage = new MemoryStorage();
    const store = loadSettings(storage);
    store.update("masterVolume", 55);
    expect(storage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? "{}").masterVolume).toBe(55);
  });

  it("uses in-memory settings when storage fails", () => {
    const store = new SettingsStore(DEFAULT_SETTINGS, new FailingStorage());
    expect(() => store.update("effectsVolume", 44)).not.toThrow();
    expect(store.settings.effectsVolume).toBe(44);
  });
});
